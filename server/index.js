import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db, save, nextId } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || "jobsite-dev-secret-change-in-prod";

app.use(express.json());

/* ── helpers ── */
const publicUser = u => { const { password, ...rest } = u; return rest; };

function timeAgo(iso) {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "щойно";
  if (m < 60) return `${m} хв тому`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} год тому`;
  const d = Math.floor(h / 24);
  if (d < 7) return d === 1 ? "1 день тому" : `${d} дн${d < 5 ? "і" : "ів"} тому`;
  const w = Math.floor(d / 7);
  return w === 1 ? "1 тиждень тому" : `${w} тиж тому`;
}

function auth(required = true) {
  return (req, res, next) => {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : null;
    if (!token) {
      if (required) return res.status(401).json({ error: "Потрібна авторизація" });
      req.user = null; return next();
    }
    try {
      const payload = jwt.verify(token, SECRET);
      req.user = db().users.find(u => u.id === payload.id) || null;
      if (!req.user && required) return res.status(401).json({ error: "Користувача не знайдено" });
      next();
    } catch {
      if (required) return res.status(401).json({ error: "Невалідний токен" });
      req.user = null; next();
    }
  };
}

/* AI-matching (MVP-эвристика): збіг навичок + зарплатні очікування */
function matchScore(job, user) {
  if (!user || user.role !== "seeker") return null;
  const skills = (user.skills || []).map(s => s.toLowerCase());
  const tags = (job.tags || []).map(t => t.toLowerCase());
  if (!tags.length) return 60;
  const overlap = tags.filter(t => skills.some(s => s.includes(t) || t.includes(s))).length;
  let score = 55 + Math.round((overlap / tags.length) * 40);
  if (user.expectedSalary && job.salaryMax >= user.expectedSalary * 0.85) score += 5;
  return Math.min(99, score);
}

function serializeJob(job, user) {
  const d = db();
  const responses = d.applications.filter(a => a.jobId === job.id).length;
  const saved = user ? d.savedJobs.some(s => s.userId === user.id && s.jobId === job.id) : false;
  const applied = user ? d.applications.some(a => a.seekerId === user.id && a.jobId === job.id) : false;
  return {
    id: job.id, title: job.title, company: job.company, logoUrl: job.logoUrl, fb: job.fb,
    location: job.location, salaryMin: job.salaryMin, salaryMax: job.salaryMax,
    salary: `${job.salaryMin} 000 – ${job.salaryMax} 000 ₴`,
    posted: timeAgo(job.createdAt), createdAt: job.createdAt,
    responses, responseTime: job.responseTime || "~4 год",
    tags: job.tags, experience: job.experience, hot: !!job.hot,
    transparency: job.transparency ?? 85, status: job.status,
    description: job.description, chat: job.chat, views: job.views,
    matchScore: matchScore(job, user) ?? Math.floor(60 + (job.id * 7) % 38),
    saved, applied,
  };
}

function notify(userId, type, text) {
  const d = db();
  d.notifications.push({ id: nextId("notifications"), userId, type, text, createdAt: new Date().toISOString(), read: false });
  save();
}

/* ── AUTH ── */
app.post("/api/auth/register", (req, res) => {
  const { email, password, name, role, company } = req.body || {};
  if (!email || !password || !name || !["seeker", "employer"].includes(role))
    return res.status(400).json({ error: "Заповніть усі поля" });
  if (password.length < 8) return res.status(400).json({ error: "Пароль — мінімум 8 символів" });
  const d = db();
  if (d.users.some(u => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(409).json({ error: "Користувач з таким email вже існує" });
  const user = {
    id: nextId("users"), role, email, password: bcrypt.hashSync(password, 8), name,
    createdAt: new Date().toISOString(),
    ...(role === "seeker"
      ? { headline: "", location: "Україна", skills: [], resume: null }
      : { company: company || name, fb: (company || name).slice(0, 2).toUpperCase(), plan: "Standard" }),
  };
  d.users.push(user); save();
  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "30d" });
  res.json({ token, user: publicUser(user) });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = db().users.find(u => u.email.toLowerCase() === (email || "").toLowerCase());
  if (!user || !bcrypt.compareSync(password || "", user.password))
    return res.status(401).json({ error: "Невірний email або пароль" });
  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "30d" });
  res.json({ token, user: publicUser(user) });
});

app.get("/api/me", auth(), (req, res) => res.json(publicUser(req.user)));

app.patch("/api/me", auth(), (req, res) => {
  const allowed = ["name", "headline", "location", "skills", "resume", "expectedSalary", "company"];
  for (const k of allowed) if (k in req.body) req.user[k] = req.body[k];
  save();
  res.json(publicUser(req.user));
});

/* ── JOBS ── */
app.get("/api/jobs", auth(false), (req, res) => {
  const { q, format, experience, minSalary } = req.query;
  let jobs = db().jobs.filter(j => j.status === "active");
  if (q) {
    const s = q.toLowerCase();
    jobs = jobs.filter(j =>
      j.title.toLowerCase().includes(s) || j.company.toLowerCase().includes(s) ||
      (j.tags || []).some(t => t.toLowerCase().includes(s)));
  }
  if (format) jobs = jobs.filter(j => j.location.toLowerCase().includes(format.toLowerCase()));
  if (experience) jobs = jobs.filter(j => j.experience === experience);
  if (minSalary) jobs = jobs.filter(j => j.salaryMax >= Number(minSalary));
  res.json(jobs.map(j => serializeJob(j, req.user)));
});

app.get("/api/jobs/:id", auth(false), (req, res) => {
  const job = db().jobs.find(j => j.id === Number(req.params.id));
  if (!job) return res.status(404).json({ error: "Вакансію не знайдено" });
  job.views = (job.views || 0) + 1; save();
  res.json(serializeJob(job, req.user));
});

app.post("/api/jobs", auth(), (req, res) => {
  if (req.user.role !== "employer") return res.status(403).json({ error: "Лише для роботодавців" });
  const { title, location, format, salaryMin, salaryMax, experience, description, tags, plan } = req.body || {};
  if (!title || !description) return res.status(400).json({ error: "Вкажіть назву та опис" });
  const d = db();
  const job = {
    id: Math.max(nextId("jobs"), 200), ownerId: req.user.id, companyId: null,
    title, company: req.user.company, logoUrl: req.user.companyLogo || null,
    fb: req.user.fb || req.user.company.slice(0, 2).toUpperCase(),
    location: [location || "Київ", format || "Офіс"].join(" · "),
    salaryMin: Number(salaryMin) || 0, salaryMax: Number(salaryMax) || 0,
    createdAt: new Date().toISOString(), responseTime: "~4 год",
    tags: tags || [], experience: experience || "1-3 роки", hot: plan === "Pro",
    transparency: salaryMin && salaryMax ? 90 : 62, status: "active",
    views: 0, description, plan: plan || "Standard",
    chat: { enabled: false, type: "telegram", handle: "", label: "" },
  };
  d.jobs.push(job); save();
  res.status(201).json(serializeJob(job, req.user));
});

app.patch("/api/jobs/:id", auth(), (req, res) => {
  const job = db().jobs.find(j => j.id === Number(req.params.id));
  if (!job) return res.status(404).json({ error: "Не знайдено" });
  if (job.ownerId !== req.user.id) return res.status(403).json({ error: "Не ваша вакансія" });
  if (req.body.status) job.status = req.body.status;
  if (req.body.chat) job.chat = { ...job.chat, ...req.body.chat };
  save();
  res.json(serializeJob(job, req.user));
});

/* saved jobs */
app.post("/api/jobs/:id/save", auth(), (req, res) => {
  const d = db(); const jobId = Number(req.params.id);
  const i = d.savedJobs.findIndex(s => s.userId === req.user.id && s.jobId === jobId);
  if (i >= 0) d.savedJobs.splice(i, 1); else d.savedJobs.push({ userId: req.user.id, jobId });
  save();
  res.json({ saved: i < 0 });
});

/* ── APPLICATIONS ── */
app.post("/api/jobs/:id/apply", auth(), (req, res) => {
  if (req.user.role !== "seeker") return res.status(403).json({ error: "Лише для шукачів" });
  const d = db(); const job = d.jobs.find(j => j.id === Number(req.params.id));
  if (!job) return res.status(404).json({ error: "Вакансію не знайдено" });
  if (d.applications.some(a => a.jobId === job.id && a.seekerId === req.user.id))
    return res.status(409).json({ error: "Ви вже відгукнулись" });
  const fit = matchScore(job, req.user) ?? 70;
  const appn = {
    id: nextId("applications"), seekerId: req.user.id, jobId: job.id, status: "new",
    fitScore: fit, appliedAt: new Date().toISOString(),
    experience: req.user.headline || "—", skills: req.user.skills || [],
    salary: req.user.expectedSalary ? `${req.user.expectedSalary}K ₴` : "—",
    lastCompany: "—",
    matchReasons: (req.user.skills || []).filter(s => (job.tags || []).map(t => t.toLowerCase()).includes(s.toLowerCase())).map(s => `Навичка: ${s}`),
    events: [{ time: new Date().toISOString(), text: `Відгук на вакансію ${job.title}` }],
  };
  d.applications.push(appn); save();
  if (job.ownerId) notify(job.ownerId, "response", `Новий відгук на «${job.title}» — ${req.user.name} (fit ${fit})`);
  res.status(201).json(appn);
});

app.get("/api/applications", auth(), (req, res) => {
  const d = db();
  if (req.user.role === "seeker") {
    const mine = d.applications.filter(a => a.seekerId === req.user.id).map(a => {
      const job = d.jobs.find(j => j.id === a.jobId) || {};
      return { ...a, applied: timeAgo(a.appliedAt), job: { id: job.id, title: job.title, company: job.company, logoUrl: job.logoUrl, fb: job.fb } };
    }).sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    return res.json(mine);
  }
  // employer: кандидати по його вакансіях
  const myJobIds = d.jobs.filter(j => j.ownerId === req.user.id).map(j => j.id);
  const jobFilter = req.query.jobId ? [Number(req.query.jobId)] : myJobIds;
  const apps = d.applications.filter(a => jobFilter.includes(a.jobId) && myJobIds.includes(a.jobId)).map(a => {
    const seeker = d.users.find(u => u.id === a.seekerId) || {};
    const job = d.jobs.find(j => j.id === a.jobId) || {};
    return {
      ...a, applied: timeAgo(a.appliedAt),
      name: seeker.name || "Кандидат",
      avatar: (seeker.name || "К").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase(),
      location: seeker.location || "Україна", role: job.title,
    };
  }).sort((a, b) => b.fitScore - a.fitScore);
  res.json(apps);
});

app.patch("/api/applications/:id", auth(), (req, res) => {
  const d = db();
  const a = d.applications.find(x => x.id === Number(req.params.id));
  if (!a) return res.status(404).json({ error: "Не знайдено" });
  const job = d.jobs.find(j => j.id === a.jobId);
  if (!job || job.ownerId !== req.user.id) return res.status(403).json({ error: "Немає доступу" });
  const order = ["new", "screening", "interview", "offer", "hired"];
  const status = req.body.status === "next"
    ? order[Math.min(order.indexOf(a.status) + 1, order.length - 1)]
    : req.body.status;
  if (!order.includes(status)) return res.status(400).json({ error: "Невірний статус" });
  a.status = status;
  a.events.push({ time: new Date().toISOString(), text: `Етап: ${status}` });
  save();
  const labels = { screening: "Ваше резюме на скринінгу", interview: "Запрошення на інтерв'ю", offer: "Вам зробили офер 🎉", hired: "Вітаємо з наймом 🎉" };
  if (labels[status]) notify(a.seekerId, "interview", `${job.company}: ${labels[status]} — ${job.title}`);
  res.json(a);
});

/* ── MISC ── */
app.get("/api/salaries", (req, res) => res.json(db().salaries));

app.get("/api/companies", (req, res) => res.json(db().companies.sort((a, b) => b.score - a.score)));

app.get("/api/giveaways", auth(false), (req, res) => {
  res.json(db().giveaways.map(g => ({
    id: g.id, company: g.company, logoUrl: g.logoUrl, fb: g.fb, prize: g.prize,
    participants: g.participants + g.entrants.length, endsIn: g.endsIn,
    entered: req.user ? g.entrants.includes(req.user.id) : false,
  })));
});

app.post("/api/giveaways/:id/enter", auth(), (req, res) => {
  const g = db().giveaways.find(x => x.id === Number(req.params.id));
  if (!g) return res.status(404).json({ error: "Не знайдено" });
  const i = g.entrants.indexOf(req.user.id);
  if (i >= 0) g.entrants.splice(i, 1); else g.entrants.push(req.user.id);
  save();
  res.json({ entered: i < 0 });
});

app.get("/api/notifications", auth(), (req, res) => {
  res.json(db().notifications.filter(n => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(n => ({ ...n, time: timeAgo(n.createdAt) })));
});

app.post("/api/notifications/read", auth(), (req, res) => {
  db().notifications.forEach(n => { if (n.userId === req.user.id) n.read = true; });
  save();
  res.json({ ok: true });
});

/* ── EMPLOYER STATS ── */
app.get("/api/employer/stats", auth(), (req, res) => {
  if (req.user.role !== "employer") return res.status(403).json({ error: "Лише для роботодавців" });
  const d = db();
  const myJobs = d.jobs.filter(j => j.ownerId === req.user.id);
  const myJobIds = myJobs.map(j => j.id);
  const apps = d.applications.filter(a => myJobIds.includes(a.jobId));
  const dayAgo = Date.now() - 864e5;
  const stage = s => apps.filter(a => ["new", "screening", "interview", "offer", "hired"].indexOf(a.status) >= ["new", "screening", "interview", "offer", "hired"].indexOf(s)).length;
  const views = myJobs.reduce((s, j) => s + (j.views || 0), 0);
  res.json({
    activeJobs: myJobs.filter(j => j.status === "active").length,
    totalCandidates: apps.length,
    newToday: apps.filter(a => new Date(a.appliedAt).getTime() > dayAgo).length,
    interviews: apps.filter(a => a.status === "interview").length,
    views,
    funnel: [
      { stage: "Перегляд", count: views, pct: 100 },
      { stage: "Відгук", count: apps.length, pct: views ? +(apps.length / views * 100).toFixed(1) : 0 },
      { stage: "Скринінг", count: stage("screening"), pct: views ? +(stage("screening") / views * 100).toFixed(1) : 0 },
      { stage: "Інтерв'ю", count: stage("interview"), pct: views ? +(stage("interview") / views * 100).toFixed(2) : 0 },
      { stage: "Офер", count: stage("offer"), pct: views ? +(stage("offer") / views * 100).toFixed(2) : 0 },
      { stage: "Найм", count: stage("hired"), pct: views ? +(stage("hired") / views * 100).toFixed(2) : 0 },
    ],
    jobs: myJobs.map(j => ({
      ...serializeJob(j, req.user),
      applicants: apps.filter(a => a.jobId === j.id).length,
      newToday: apps.filter(a => a.jobId === j.id && new Date(a.appliedAt).getTime() > dayAgo).length,
      fitAvg: (() => { const ja = apps.filter(a => a.jobId === j.id); return ja.length ? Math.round(ja.reduce((s, a) => s + a.fitScore, 0) / ja.length) : 0; })(),
    })),
  });
});

/* ── "AI" генератори (MVP: шаблонна генерація на сервері) ── */
app.post("/api/ai/job-description", auth(), (req, res) => {
  const { title } = req.body || {};
  res.json({
    description: `Ми шукаємо досвідченого ${title || "спеціаліста"}, який приєднається до нашої команди та допоможе будувати продукти наступного покоління.

Що ви будете робити:
• Розробка та підтримка ключових функцій продукту
• Співпраця з дизайнерами, продакт-менеджерами та backend-командою
• Участь у code review та менторство junior-колег
• Оптимізація продуктивності та покращення UX

Наші очікування:
• 3+ років комерційного досвіду
• Глибоке розуміння сучасних фреймворків та патернів
• Досвід роботи з тестуванням та CI/CD
• Англійська рівня Upper-Intermediate+

Пропонуємо:
• Конкурентну компенсацію
• Гнучкий графік та можливість повної віддаленої роботи
• Медичне страхування, спортзал, навчання
• 28 днів відпустки + державні свята`,
  });
});

app.post("/api/ai/resume", auth(), (req, res) => {
  const { text } = req.body || {};
  const KNOWN = ["React", "TypeScript", "JavaScript", "Node.js", "Python", "SQL", "Figma", "Java", "Vue", "Angular", "AWS", "Docker", "Excel", "CRM", "Agile", "Scrum", "GraphQL", "Next.js"];
  const found = KNOWN.filter(k => (text || "").toLowerCase().includes(k.toLowerCase()));
  const years = ((text || "").match(/(\d+)\s*(рок|год|year)/) || [])[1];
  const resume = {
    name: req.user.name,
    title: req.user.headline || "Спеціаліст",
    summary: `Спеціаліст із ${years ? years + "+ років" : "практичним"} досвідом. ${found.length ? "Ключовий стек: " + found.slice(0, 4).join(", ") + "." : ""} Орієнтація на результат та якість.`,
    skills: found.length ? found : req.user.skills || [],
    generatedAt: new Date().toISOString(),
  };
  req.user.resume = resume;
  if (found.length) req.user.skills = [...new Set([...(req.user.skills || []), ...found])];
  save();
  res.json(resume);
});

/* ── static frontend ── */
const dist = path.join(__dirname, "..", "client", "dist");
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));

app.listen(PORT, () => {
  console.log(`\n  Jobsite працює: http://localhost:${PORT}\n`);
  console.log("  Демо-акаунти:");
  console.log("   Кандидат:     candidate@jobsite.ua / demo1234");
  console.log("   Роботодавець: employer@jobsite.ua  / demo1234\n");
});
