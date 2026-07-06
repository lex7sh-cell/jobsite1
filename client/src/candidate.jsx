/* Кабінет кандидата (mobile-first, як у прототипі) — на реальних даних API */
import { useEffect, useRef, useState } from "react";
import { C, L, CompanyLogo, Pill, Btn, Card, JobChatButton } from "./ui.jsx";
import { get, post, patch } from "./api.js";

/* ── навігація ── */
function StatusBar() {
  const now = new Date();
  const t = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 24px 4px", fontSize: 13, fontWeight: 700, color: C.black }}>
      <span>{t}</span>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <L.Signal size={13} color={C.black} />
        <L.Wifi size={13} color={C.black} />
        <div style={{ width: 20, height: 11, border: `1.5px solid ${C.black}`, borderRadius: 3, position: "relative", marginLeft: 2 }}>
          <div style={{ position: "absolute", left: 1.5, top: 1.5, bottom: 1.5, right: 3, background: C.black, borderRadius: 1.5 }} />
          <div style={{ position: "absolute", right: -3, top: 3, width: 2, height: 4, background: C.black, borderRadius: "0 1px 1px 0" }} />
        </div>
      </div>
    </div>
  );
}

function BottomNav({ active, onNavigate }) {
  const items = [
    { id: "home", icon: L.Home, label: "Головна" },
    { id: "search", icon: L.Search, label: "Пошук" },
    { id: "apps", icon: L.Send, label: "Відгуки" },
    { id: "salary", icon: L.BarChart3, label: "Зарплати" },
    { id: "profile", icon: L.User, label: "Профіль" },
  ];
  return (
    <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", padding: "8px 0 22px", background: C.white, borderTop: `1px solid ${C.gray08}` }}>
      {items.map(item => {
        const Icon = item.icon, on = active === item.id;
        return (
          <button key={item.id} onClick={() => onNavigate(item.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, background: "none", border: "none", padding: "6px 10px" }}>
            <div style={{ width: 36, height: 34, borderRadius: 10, background: on ? C.yellow : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}>
              <Icon size={20} color={on ? C.black : C.gray30} strokeWidth={on ? 2.4 : 1.8} />
            </div>
            <span style={{ fontSize: 10, fontWeight: on ? 800 : 500, color: on ? C.black : C.gray50 }}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function TopBar({ title, onBack, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0 18px" }}>
      {onBack && (
        <button onClick={onBack} className="btn-ghost hoverable" style={{ background: C.gray04, border: "none", borderRadius: 10, padding: 8 }}>
          <L.ArrowLeft size={20} color={C.black} strokeWidth={2.4} />
        </button>
      )}
      <span style={{ fontSize: 22, fontWeight: 900, color: C.black, flex: 1, letterSpacing: -0.6 }}>{title}</span>
      {right}
    </div>
  );
}

function SectionHeader({ title, action, onAction }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, marginTop: 4 }}>
      <span style={{ fontSize: 19, fontWeight: 900, color: C.black, letterSpacing: -0.4 }}>{title}</span>
      {action && <button onClick={onAction} style={{ fontSize: 13, color: C.black, fontWeight: 700, background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 3 }}>{action}<L.ChevronRight size={14} /></button>}
    </div>
  );
}

/* ── картка вакансії ── */
function JobCard({ job, onOpen }) {
  const [saved, setSaved] = useState(job.saved);
  const toggleSave = async (e) => {
    e.stopPropagation();
    setSaved(!saved);
    try { await post(`/jobs/${job.id}/save`); } catch { setSaved(saved); }
  };
  return (
    <Card onClick={() => onOpen(job)} style={{ border: job.hot ? `2px solid ${C.yellow}` : `1px solid ${C.gray08}`, position: "relative" }} padding={16}>
      {job.hot && (
        <div style={{ position: "absolute", top: 0, right: 18, background: C.yellow, color: C.black, fontSize: 10, fontWeight: 900, padding: "4px 12px 5px", borderRadius: "0 0 8px 8px", letterSpacing: 0.8 }}>
          ТОП
        </div>
      )}
      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <CompanyLogo url={job.logoUrl} fb={job.fb} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.black, marginBottom: 3, lineHeight: 1.25, letterSpacing: -0.2 }}>{job.title}</div>
          <div style={{ fontSize: 13, color: C.gray70, marginBottom: 4, fontWeight: 500 }}>{job.company}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: C.gray50 }}>
            <L.MapPin size={12} />{job.location}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
        <Pill bg={C.yellowLight} color={C.black} bold><L.Wallet size={11} />{job.salary}</Pill>
        <Pill bg={job.matchScore >= 85 ? C.successLight : C.yellowLight} color={job.matchScore >= 85 ? C.success : C.black} bold>
          <L.Sparkles size={11} />{job.matchScore}% збіг
        </Pill>
        {job.applied && <Pill bg={C.infoLight} color={C.info} bold><L.CheckCircle2 size={11} />Відгук</Pill>}
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {job.tags.map(t => (
          <span key={t} style={{ background: C.gray04, color: C.gray70, padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>{t}</span>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${C.gray08}`, paddingTop: 10 }}>
        <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.gray50, fontWeight: 500 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 3 }}><L.Clock size={11} />{job.posted}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 3 }}><L.Send size={11} />{job.responses}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 3 }}><L.MessageCircle size={11} />{job.responseTime}</span>
        </div>
        <button onClick={toggleSave} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
          <L.Heart size={20} color={saved ? C.danger : C.gray30} fill={saved ? C.danger : "none"} strokeWidth={2} />
        </button>
      </div>
    </Card>
  );
}

/* ── головна ── */
function CandHome({ jobs, unread, onNavigate, onOpenJob, onLogout }) {
  const [q, setQ] = useState("");
  const best = jobs.filter(j => j.matchScore >= 85);
  const rest = jobs.filter(j => j.matchScore < 85).slice(0, 3);
  return (
    <div style={{ padding: "0 18px 18px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0" }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 900, color: C.black, letterSpacing: -1 }}>
            Jobsite<span style={{ color: C.yellow }}>.</span>
          </div>
          <div style={{ fontSize: 13, color: C.gray50, marginTop: 2, fontWeight: 500 }}>{best.length} матчів для вас</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onLogout} title="Вийти" className="btn-ghost hoverable" style={{ background: C.gray04, border: "none", borderRadius: 10, padding: 11 }}>
            <L.LogOut size={16} color={C.black} />
          </button>
          <button onClick={() => onNavigate("notifications")} className="hoverable" style={{ position: "relative", background: C.black, borderRadius: 10, padding: 11, border: "none" }}>
            <L.Bell size={16} color={C.white} />
            {unread > 0 && <div className="pulse" style={{ position: "absolute", top: 7, right: 7, width: 8, height: 8, background: C.yellow, borderRadius: 4, border: `2px solid ${C.black}` }} />}
          </button>
        </div>
      </div>

      <Card style={{ border: `2px solid ${C.black}`, marginBottom: 16 }} padding={16}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <L.Sparkles size={17} color={C.black} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 900, color: C.black, letterSpacing: -0.2 }}>AI-пошук</span>
          <Pill bg={C.black} color={C.yellow} bold small>NEW</Pill>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input value={q} onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === "Enter" && onNavigate("search", q)}
            placeholder="Робота близько до дому з гнучким графіком..."
            style={{ flex: 1, border: "none", outline: "none", fontSize: 14, color: C.black, background: "transparent", padding: "2px 0" }} />
          <button onClick={() => onNavigate("search", q)} className="hoverable" style={{ background: C.black, border: "none", borderRadius: 8, padding: 10, cursor: "pointer", display: "flex" }}>
            <L.Search size={16} color={C.yellow} />
          </button>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
          {["Віддалено", "Без досвіду", "Гнучкий графік", "IT"].map(t => (
            <button key={t} onClick={() => onNavigate("search", t)} className="hoverable" style={{ background: C.gray04, color: C.gray90, border: `1px solid ${C.gray08}`, borderRadius: 999, padding: "5px 12px", fontSize: 11, fontWeight: 700 }}>{t}</button>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        {[
          { icon: L.FileText, label: "Резюме за 60с", desc: "AI створить за вас", screen: "resume", bg: C.yellow, iconBg: C.black, iconColor: C.yellow },
          { icon: L.TrendingUp, label: "Огляд зарплат", desc: "Реальні дані ринку", screen: "salary", bg: C.black, iconBg: C.yellow, iconColor: C.black },
          { icon: L.Gift, label: "Розіграш мерчу", desc: "Подарунки від компаній", screen: "merch", bg: C.white, iconBg: C.yellow, iconColor: C.black, border: true },
          { icon: L.Shield, label: "Індекс прозорості", desc: "Рейтинг компаній", screen: "transparency", bg: C.white, iconBg: C.yellow, iconColor: C.black, border: true },
        ].map((a, i) => {
          const Icon = a.icon;
          const fg = a.bg === C.black ? C.white : C.black;
          return (
            <button key={i} onClick={() => onNavigate(a.screen)} className="hoverable" style={{
              background: a.bg, border: a.border ? `2px solid ${C.black}` : "none",
              borderRadius: 14, padding: 16, cursor: "pointer", textAlign: "left",
            }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: a.iconBg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                <Icon size={19} color={a.iconColor} />
              </div>
              <div style={{ color: fg, fontSize: 13, fontWeight: 800, letterSpacing: -0.2 }}>{a.label}</div>
              <div style={{ color: fg, opacity: 0.6, fontSize: 11, marginTop: 2, fontWeight: 500 }}>{a.desc}</div>
            </button>
          );
        })}
      </div>

      <SectionHeader title="Найкращі матчі" action="Усі" onAction={() => onNavigate("search")} />
      {best.map(job => <JobCard key={job.id} job={job} onOpen={onOpenJob} />)}

      <SectionHeader title="Нові вакансії" action="Усі" onAction={() => onNavigate("search")} />
      {rest.map(job => <JobCard key={job.id} job={job} onOpen={onOpenJob} />)}
    </div>
  );
}

/* ── пошук ── */
function CandSearch({ onOpenJob, initialQ = "" }) {
  const [q, setQ] = useState(initialQ);
  const [flt, setFlt] = useState(false);
  const [format, setFormat] = useState(null);
  const [exp, setExp] = useState(null);
  const [minSal, setMinSal] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (format) p.set("format", format);
    if (exp) p.set("experience", exp);
    if (minSal) p.set("minSalary", minSal);
    const t = setTimeout(() => {
      setLoading(true);
      get(`/jobs?${p}`).then(setJobs).catch(() => {}).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q, format, exp, minSal]);

  const chip = (on) => ({
    background: on ? C.yellow : C.gray04, color: on ? C.black : C.gray70,
    border: "none", borderRadius: 999, padding: "6px 14px", fontSize: 12, fontWeight: on ? 800 : 600,
  });

  return (
    <div style={{ padding: "0 18px 18px" }}>
      <div style={{ padding: "16px 0 12px" }}>
        <div style={{ fontSize: 24, fontWeight: 900, color: C.black, letterSpacing: -0.8 }}>Пошук вакансій</div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: C.white, border: `2px solid ${C.black}`, borderRadius: 10, padding: "10px 14px" }}>
          <L.Search size={18} color={C.gray50} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Посада, компанія, навички..." style={{ flex: 1, border: "none", outline: "none", fontSize: 14, color: C.black, background: "transparent" }} />
          {q && <button onClick={() => setQ("")} style={{ background: "none", border: "none", padding: 2 }}><L.X size={16} color={C.gray50} /></button>}
        </div>
        <button onClick={() => setFlt(!flt)} className="hoverable" style={{ background: flt ? C.black : C.white, border: `2px solid ${C.black}`, borderRadius: 10, padding: "10px 12px" }}>
          <L.Sliders size={18} color={flt ? C.yellow : C.black} />
        </button>
      </div>

      {flt && (
        <Card style={{ marginBottom: 14 }} padding={16}>
          <div style={{ fontSize: 13, fontWeight: 900, color: C.black, marginBottom: 12 }}>Фільтри</div>
          <div style={{ fontSize: 11, color: C.gray50, marginBottom: 6, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Формат</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {["Віддалено", "Офіс", "Гібрид"].map(f => (
              <button key={f} onClick={() => setFormat(format === f ? null : f)} style={chip(format === f)}>{f}</button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: C.gray50, marginBottom: 6, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Досвід</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {["Без досвіду", "1-3 роки", "3-5 років", "5+ років"].map(f => (
              <button key={f} onClick={() => setExp(exp === f ? null : f)} style={chip(exp === f)}>{f}</button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: C.gray50, marginBottom: 6, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Зарплата від</div>
          <div style={{ display: "flex", gap: 6 }}>
            {[15, 25, 40, 60].map(f => (
              <button key={f} onClick={() => setMinSal(minSal === f ? null : f)} style={{ ...chip(minSal === f), borderRadius: 8, padding: "8px 0", flex: 1 }}>{f}K ₴</button>
            ))}
          </div>
        </Card>
      )}

      <div style={{ fontSize: 12, color: C.gray50, marginBottom: 12, fontWeight: 600 }}>
        {loading ? "Шукаємо..." : `${jobs.length} вакансій знайдено`}
      </div>
      {jobs.map(job => <JobCard key={job.id} job={job} onOpen={onOpenJob} />)}
      {!loading && jobs.length === 0 && (
        <Card style={{ textAlign: "center", padding: 30 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.black, marginBottom: 4 }}>Нічого не знайдено</div>
          <div style={{ fontSize: 12, color: C.gray50 }}>Спробуйте змінити запит або фільтри</div>
        </Card>
      )}
    </div>
  );
}

/* ── мої відгуки ── */
const STAGE_LABEL = { new: "Надіслано", screening: "Переглянуто", interview: "Інтерв'ю", offer: "Офер", hired: "Найнято" };

function CandApps() {
  const [apps, setApps] = useState([]);
  useEffect(() => { get("/applications").then(setApps).catch(() => {}); }, []);
  const count = s => apps.filter(a => a.status === s).length;
  const stages = [
    { label: "Надіслано", count: apps.length, icon: L.Send, hot: true },
    { label: "Перегляд", count: count("screening"), icon: L.Eye },
    { label: "Інтерв'ю", count: count("interview"), icon: L.MessageCircle },
    { label: "Офер", count: count("offer") + count("hired"), icon: L.Award },
  ];
  return (
    <div style={{ padding: "0 18px 18px" }}>
      <div style={{ padding: "16px 0 16px" }}>
        <div style={{ fontSize: 24, fontWeight: 900, color: C.black, letterSpacing: -0.8 }}>Мої відгуки</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 20 }}>
        {stages.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={{ background: s.hot ? C.yellow : C.white, borderRadius: 12, padding: "14px 6px", textAlign: "center", border: s.hot ? "none" : `1px solid ${C.gray08}` }}>
              <Icon size={16} color={C.black} style={{ marginBottom: 6 }} />
              <div style={{ fontSize: 22, fontWeight: 900, color: C.black, letterSpacing: -0.6 }}>{s.count}</div>
              <div style={{ fontSize: 10, color: s.hot ? C.gray90 : C.gray50, fontWeight: 700, marginTop: 2 }}>{s.label}</div>
            </div>
          );
        })}
      </div>
      {apps.map(app => (
        <Card key={app.id} style={{ display: "flex", gap: 12, alignItems: "center" }} padding={14}>
          <CompanyLogo url={app.job.logoUrl} fb={app.job.fb} size={44} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.black, letterSpacing: -0.2 }}>{app.job.title}</div>
            <div style={{ fontSize: 12, color: C.gray50, marginTop: 1, fontWeight: 500 }}>{app.job.company}</div>
            {app.note && <div style={{ fontSize: 11, color: C.gray50, marginTop: 4 }}>{app.note}</div>}
          </div>
          <div style={{ textAlign: "right" }}>
            <Pill bg={app.status === "interview" ? C.yellow : app.status === "offer" || app.status === "hired" ? C.successLight : C.gray04}
              color={app.status === "offer" || app.status === "hired" ? C.success : C.black} bold>
              {STAGE_LABEL[app.status]}
            </Pill>
            <div style={{ fontSize: 10, color: C.gray50, marginTop: 4, fontWeight: 500 }}>{app.applied}</div>
          </div>
        </Card>
      ))}
      {apps.length === 0 && (
        <Card style={{ textAlign: "center", padding: 30 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.black, marginBottom: 4 }}>Поки що немає відгуків</div>
          <div style={{ fontSize: 12, color: C.gray50 }}>Знайдіть вакансію та натисніть «Відгукнутися»</div>
        </Card>
      )}
    </div>
  );
}

/* ── зарплати ── */
function CandSalary() {
  const [data, setData] = useState([]);
  useEffect(() => { get("/salaries").then(setData).catch(() => {}); }, []);
  const mx = 120;
  const month = new Date().toLocaleDateString("uk-UA", { month: "long", year: "numeric" });
  return (
    <div style={{ padding: "0 18px 18px" }}>
      <div style={{ padding: "16px 0 16px" }}>
        <div style={{ fontSize: 24, fontWeight: 900, color: C.black, letterSpacing: -0.8 }}>Огляд зарплат</div>
        <div style={{ fontSize: 13, color: C.gray50, marginTop: 2, fontWeight: 500 }}>Реальні дані з оферів · {month}</div>
      </div>
      <Card>
        {data.map((d, i) => (
          <div key={i} style={{ marginBottom: i < data.length - 1 ? 20 : 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: C.black, letterSpacing: -0.2 }}>{d.role}</span>
              <span style={{ fontSize: 11, color: C.gray50, fontWeight: 500 }}>{d.count} оферів</span>
            </div>
            <div style={{ position: "relative", height: 30, background: C.gray04, borderRadius: 6, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: (d.min / mx * 100) + "%", width: ((d.max - d.min) / mx * 100) + "%", height: "100%", background: C.yellowMuted }} />
              <div style={{ position: "absolute", left: (d.median / mx * 100) + "%", top: 0, bottom: 0, width: 3, background: C.black }} />
              <div style={{ position: "absolute", left: (d.median / mx * 100) + "%", top: "50%", transform: "translate(-50%,-50%)", background: C.black, color: C.yellow, fontSize: 10, fontWeight: 900, padding: "3px 8px", borderRadius: 4, letterSpacing: 0.3 }}>{d.median}K</div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              <span style={{ fontSize: 10, color: C.gray50, fontWeight: 600 }}>{d.min}K ₴</span>
              <span style={{ fontSize: 10, color: C.gray50, fontWeight: 600 }}>{d.max}K ₴</span>
            </div>
          </div>
        ))}
      </Card>
      <Card yellow style={{ marginTop: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 900, color: C.black, marginBottom: 6, letterSpacing: -0.3 }}>Тренд ринку 2026</div>
        <div style={{ fontSize: 13, color: C.gray90, lineHeight: 1.6 }}>Середня зарплата зросла на <strong>+22%</strong> за рік. Найбільше зростання: IT (+28%), логістика (+19%), сервіс (+15%).</div>
      </Card>
    </div>
  );
}

/* ── профіль ── */
function CandProfile({ user, setUser, apps, onNavigate, onLogout }) {
  const [adding, setAdding] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const skills = user.skills || [];
  const completeness = Math.min(100, 40 + skills.length * 8 + (user.resume ? 15 : 0) + (user.headline ? 5 : 0));

  const saveSkills = async (next) => {
    const updated = await patch("/me", { skills: next });
    setUser(updated);
  };
  const addSkill = async () => {
    if (!newSkill.trim()) return;
    await saveSkills([...skills, newSkill.trim()]);
    setNewSkill(""); setAdding(false);
  };

  return (
    <div style={{ padding: "0 18px 18px" }}>
      <div style={{ padding: "16px 0 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 24, fontWeight: 900, color: C.black, letterSpacing: -0.8 }}>Профіль</div>
        <button onClick={onLogout} className="btn-ghost hoverable" style={{ background: C.gray04, border: "none", borderRadius: 10, padding: "8px 12px", display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700 }}>
          <L.LogOut size={13} /> Вийти
        </button>
      </div>
      <Card style={{ textAlign: "center", border: `2px solid ${C.black}` }} padding={24}>
        <div style={{ width: 76, height: 76, borderRadius: 38, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 30, fontWeight: 900, color: C.black, letterSpacing: -1 }}>
          {user.name?.[0] || "?"}
        </div>
        <div style={{ fontSize: 19, fontWeight: 900, color: C.black, letterSpacing: -0.5 }}>{user.name}</div>
        <div style={{ fontSize: 13, color: C.gray50, marginTop: 2, fontWeight: 500 }}>{user.headline || "Додайте посаду в резюме"}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: 6, alignItems: "center" }}>
          <L.MapPin size={12} color={C.gray50} />
          <span style={{ fontSize: 12, color: C.gray50 }}>{user.location || "Україна"}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 28, marginTop: 22, paddingTop: 20, borderTop: `1px solid ${C.gray08}` }}>
          {[
            { val: completeness + "%", label: "Профіль" },
            { val: apps.length, label: "Відгуків" },
            { val: apps.filter(a => a.status === "interview").length, label: "Інтерв'ю" },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.black, letterSpacing: -0.5 }}>{s.val}</div>
              <div style={{ fontSize: 10, color: C.gray50, fontWeight: 700, marginTop: 2, textTransform: "uppercase", letterSpacing: 0.5 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 900, color: C.black, letterSpacing: -0.2 }}>Навички</span>
          <button onClick={() => setAdding(!adding)} style={{ background: "none", border: "none", fontSize: 12, color: C.black, fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>
            {adding ? "Готово" : "Редагувати"}
          </button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {skills.map(s => (
            <span key={s} style={{ background: C.yellow, color: C.black, padding: "6px 13px", borderRadius: 999, fontSize: 12, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 5 }}>
              {s}
              {adding && <L.X size={12} style={{ cursor: "pointer" }} onClick={() => saveSkills(skills.filter(x => x !== s))} />}
            </span>
          ))}
          {adding ? (
            <span style={{ display: "inline-flex", gap: 4 }}>
              <input value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key === "Enter" && addSkill()}
                placeholder="Нова навичка" autoFocus
                style={{ border: `2px solid ${C.black}`, borderRadius: 999, padding: "4px 12px", fontSize: 12, width: 120 }} />
              <button onClick={addSkill} style={{ background: C.black, color: C.yellow, border: "none", borderRadius: 999, padding: "4px 12px", fontSize: 12, fontWeight: 800 }}>OK</button>
            </span>
          ) : (
            <button onClick={() => setAdding(true)} style={{ background: C.gray04, color: C.gray50, padding: "6px 13px", borderRadius: 999, fontSize: 12, fontWeight: 700, border: "none", display: "flex", alignItems: "center", gap: 4 }}>
              <L.Plus size={13} /> Додати
            </button>
          )}
        </div>
      </Card>
      {[
        { icon: L.FileText, label: "Моє резюме", desc: user.resume ? "Резюме створено — переглянути" : "AI-генератор резюме", screen: "resume" },
        { icon: L.Gift, label: "Розіграші мерчу", desc: "Подарунки від роботодавців", screen: "merch" },
        { icon: L.Shield, label: "Пошук за ІПН / промном", desc: "Інтеграція з держсервісами — скоро", screen: null },
        { icon: L.BookOpen, label: "ФОП статус", desc: "Перевірка статусу — скоро", screen: null },
        { icon: L.Bell, label: "Сповіщення", desc: "Всі повідомлення", screen: "notifications" },
      ].map((it, i) => {
        const Icon = it.icon;
        return (
          <button key={i} onClick={() => it.screen && onNavigate(it.screen)} className="hoverable card-hover" style={{ display: "flex", alignItems: "center", gap: 12, background: C.white, border: `1px solid ${C.gray08}`, borderRadius: 12, padding: 14, marginBottom: 8, width: "100%", textAlign: "left", opacity: it.screen ? 1 : 0.55 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={18} color={C.black} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.black, letterSpacing: -0.2 }}>{it.label}</div>
              <div style={{ fontSize: 11, color: C.gray50, marginTop: 1, fontWeight: 500 }}>{it.desc}</div>
            </div>
            <L.ChevronRight size={18} color={C.gray30} />
          </button>
        );
      })}
    </div>
  );
}

/* ── сповіщення ── */
function CandNotif({ onBack, onRead }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    get("/notifications").then(n => {
      setItems(n);
      if (n.some(x => !x.read)) post("/notifications/read").then(onRead).catch(() => {});
    }).catch(() => {});
  }, []);
  const iconMap = { match: L.Sparkles, response: L.Eye, interview: L.MessageCircle, merch: L.Gift, salary: L.TrendingUp };
  return (
    <div style={{ padding: "0 18px 18px" }}>
      <TopBar title="Сповіщення" onBack={onBack} />
      {items.map(n => {
        const Icon = iconMap[n.type] || L.Bell;
        return (
          <div key={n.id} className="hoverable" style={{ display: "flex", gap: 12, alignItems: "flex-start", background: n.read ? C.white : C.yellowLight, borderRadius: 12, padding: 14, marginBottom: 8, border: `1px solid ${n.read ? C.gray08 : C.yellowDark + "44"}` }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: n.read ? C.gray04 : C.yellow, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon size={17} color={C.black} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: n.read ? 600 : 800, color: C.black, lineHeight: 1.4 }}>{n.text}</div>
              <div style={{ fontSize: 11, color: C.gray50, marginTop: 5, fontWeight: 500 }}>{n.time}</div>
            </div>
            {!n.read && <div style={{ width: 8, height: 8, borderRadius: 4, background: C.black, flexShrink: 0, marginTop: 6 }} />}
          </div>
        );
      })}
      {items.length === 0 && <div style={{ textAlign: "center", color: C.gray50, fontSize: 13, padding: 30 }}>Сповіщень немає</div>}
    </div>
  );
}

/* ── резюме за 60 секунд ── */
function CandResume({ user, setUser, onBack }) {
  const [step, setStep] = useState(user.resume ? 2 : 0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const resume = user.resume;

  const generate = async () => {
    setBusy(true);
    try {
      await post("/ai/resume", { text });
      const updated = await get("/me");
      setUser(updated);
      setStep(2);
    } catch { /* noop */ } finally { setBusy(false); }
  };

  return (
    <div style={{ padding: "0 18px 18px" }}>
      <TopBar title="Резюме за 60 секунд" onBack={onBack} />
      <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
        {[0, 1, 2].map(i => <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? C.black : C.gray08, transition: "background 0.3s" }} />)}
      </div>
      {step === 0 && (
        <div className="fade-in">
          <Card style={{ textAlign: "center", border: `2px solid ${C.black}`, marginBottom: 16 }} padding={26}>
            <div style={{ width: 60, height: 60, borderRadius: 14, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <L.Sparkles size={28} color={C.black} />
            </div>
            <div style={{ fontSize: 19, fontWeight: 900, color: C.black, marginBottom: 8, letterSpacing: -0.5 }}>AI створить резюме за вас</div>
            <div style={{ fontSize: 13, color: C.gray50, lineHeight: 1.5 }}>Просто опишіть свій досвід — далі все зробить AI</div>
          </Card>
          <Btn full variant="black" leftIcon={L.Globe} onClick={() => setStep(1)}>Імпорт з LinkedIn (скоро)</Btn>
          <div style={{ height: 10 }} />
          <Btn full variant="outline" leftIcon={L.FileText} onClick={() => setStep(1)}>Описати текстом</Btn>
        </div>
      )}
      {step === 1 && (
        <div className="fade-in">
          <div style={{ fontSize: 17, fontWeight: 900, color: C.black, marginBottom: 12, letterSpacing: -0.4 }}>Розкажіть про себе</div>
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="Напр.: Працюю 3 роки в IT, знаю React та TypeScript. Шукаю віддалену позицію frontend розробника..."
            style={{ width: "100%", height: 150, border: `2px solid ${C.black}`, borderRadius: 10, padding: 14, fontSize: 14, color: C.black, resize: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
          <div style={{ display: "flex", gap: 8, marginTop: 12, marginBottom: 20 }}>
            <Btn variant="outline" size="sm" leftIcon={L.Mic}>Голосом</Btn>
            <Btn variant="outline" size="sm" leftIcon={L.Camera}>Фото документу</Btn>
          </div>
          <Btn full leftIcon={L.Sparkles} onClick={generate} disabled={busy || !text.trim()}>
            {busy ? "AI генерує..." : "Згенерувати резюме"}
          </Btn>
        </div>
      )}
      {step === 2 && resume && (
        <div className="fade-in">
          <div style={{ background: C.successLight, borderRadius: 10, padding: 14, marginBottom: 16, display: "flex", alignItems: "center", gap: 10, border: `1px solid ${C.success}33` }}>
            <L.CheckCircle2 size={20} color={C.success} />
            <span style={{ fontSize: 14, fontWeight: 800, color: C.success }}>Резюме збережено у профілі</span>
          </div>
          <Card style={{ border: `2px solid ${C.black}` }} padding={22}>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.black, marginBottom: 2, letterSpacing: -0.6 }}>{resume.name}</div>
            <div style={{ fontSize: 13, color: C.gray70, fontWeight: 700, marginBottom: 14 }}>{resume.title}</div>
            <div style={{ fontSize: 13, color: C.gray70, lineHeight: 1.6, marginBottom: 16 }}>{resume.summary}</div>
            <div style={{ fontSize: 11, fontWeight: 900, color: C.gray50, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Навички</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {resume.skills.map(s => <span key={s} style={{ background: C.yellow, color: C.black, padding: "4px 11px", borderRadius: 999, fontSize: 11, fontWeight: 800 }}>{s}</span>)}
            </div>
          </Card>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <Btn variant="outline" full onClick={() => setStep(1)}>Перегенерувати</Btn>
            <Btn full onClick={onBack}>Готово</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── розіграші ── */
function CandMerch({ onBack }) {
  const [items, setItems] = useState([]);
  const load = () => get("/giveaways").then(setItems).catch(() => {});
  useEffect(() => { load(); }, []);
  const toggle = async (id) => {
    await post(`/giveaways/${id}/enter`);
    load();
  };
  const enteredCount = items.filter(g => g.entered).length;
  return (
    <div style={{ padding: "0 18px 18px" }}>
      <TopBar title="Розіграш мерчу" onBack={onBack} />
      <Card yellow style={{ marginBottom: 16 }} padding={18}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <L.Gift size={20} color={C.black} />
          <span style={{ fontWeight: 900, fontSize: 15, color: C.black, letterSpacing: -0.3 }}>Подарунки від роботодавців</span>
        </div>
        <div style={{ fontSize: 13, color: C.gray90, lineHeight: 1.5 }}>Реєструйтесь на вакансії та отримуйте шанс виграти фірмовий мерч. Кожен відгук — додатковий шанс!</div>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
        {[{ icon: L.Trophy, val: items.length, label: "Активних" }, { icon: L.Ticket, val: enteredCount, label: "Участь" }, { icon: L.Package, val: 0, label: "Виграно" }].map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i} style={{ textAlign: "center", marginBottom: 0 }} padding={14}>
              <Icon size={18} color={C.black} style={{ marginBottom: 6 }} />
              <div style={{ fontSize: 22, fontWeight: 900, color: C.black, letterSpacing: -0.5 }}>{s.val}</div>
              <div style={{ fontSize: 10, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4, marginTop: 2 }}>{s.label}</div>
            </Card>
          );
        })}
      </div>
      {items.map(g => (
        <Card key={g.id} style={{ overflow: "hidden", border: `2px solid ${g.entered ? C.yellow : C.gray08}` }} padding={0}>
          <div style={{ background: C.black, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
            <CompanyLogo url={g.logoUrl} fb={g.fb} size={42} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 900, color: C.white, letterSpacing: -0.3 }}>{g.company}</div>
              <div style={{ fontSize: 12, color: C.yellow, marginTop: 1, fontWeight: 500 }}>{g.prize}</div>
            </div>
          </div>
          <div style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 12, color: C.gray50, display: "flex", alignItems: "center", gap: 4, fontWeight: 500 }}>
                <L.Users size={12} /> {g.participants} учасників
              </span>
              <Pill bg={C.yellow} color={C.black} bold><L.Clock size={11} />{g.endsIn}</Pill>
            </div>
            {g.entered ? (
              <button onClick={() => toggle(g.id)} style={{ width: "100%", background: C.successLight, color: C.success, border: `1px solid ${C.success}33`, borderRadius: 10, padding: 11, fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <L.CheckCircle2 size={16} /> Ви берете участь
              </button>
            ) : (
              <Btn full size="sm" leftIcon={L.Gift} onClick={() => toggle(g.id)}>Взяти участь</Btn>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ── індекс прозорості ── */
function CandTransparency({ onBack }) {
  const [companies, setCompanies] = useState([]);
  useEffect(() => { get("/companies").then(setCompanies).catch(() => {}); }, []);
  return (
    <div style={{ padding: "0 18px 18px" }}>
      <TopBar title="Індекс прозорості" onBack={onBack} />
      <div style={{ fontSize: 13, color: C.gray50, marginBottom: 16, lineHeight: 1.5 }}>Рейтинг компаній на основі відгуків працівників, прозорості зарплат та швидкості відповіді</div>
      {companies.map((c, i) => (
        <Card key={i}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
            <CompanyLogo url={c.logoUrl} fb={c.fb} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 900, color: C.black, letterSpacing: -0.3 }}>{c.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                <L.Star size={12} color={C.yellow} fill={C.yellow} />
                <span style={{ fontSize: 12, color: C.gray50, fontWeight: 500 }}>{c.reviews} відгуків</span>
              </div>
            </div>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: c.score >= 90 ? C.yellow : c.score >= 85 ? C.yellowLight : C.gray04, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.black, lineHeight: 1, letterSpacing: -0.5 }}>{c.score}</div>
              <div style={{ fontSize: 8, color: C.gray50, fontWeight: 800, letterSpacing: 0.8, marginTop: 2 }}>ІНДЕКС</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { label: "Відповідь", val: "~" + c.responseTime },
              { label: "Зарплата", val: c.salaryOpen ? "Відкрита" : "Закрита", color: c.salaryOpen ? C.success : C.danger },
              { label: "Плюси", val: c.pros, flex: 2 },
            ].map((m, k) => (
              <div key={k} style={{ flex: m.flex || 1, background: C.gray04, borderRadius: 8, padding: "8px 10px" }}>
                <div style={{ fontSize: 10, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{m.label}</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: m.color || C.black, marginTop: 2 }}>{m.val}</div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ── деталі вакансії ── */
function CandJobDetail({ jobId, onBack, onApplied }) {
  const [job, setJob] = useState(null);
  const [applying, setApplying] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { get(`/jobs/${jobId}`).then(setJob).catch(() => {}); }, [jobId]);

  if (!job) return <div style={{ padding: 40, textAlign: "center", color: C.gray50 }}>Завантаження...</div>;

  const apply = async () => {
    setApplying(true);
    try {
      await post(`/jobs/${job.id}/apply`);
      setDone(true);
      onApplied?.();
    } catch (ex) {
      if (ex.status === 409) setDone(true);
    } finally { setApplying(false); }
  };

  const toggleSave = async () => {
    setJob(j => ({ ...j, saved: !j.saved }));
    try { await post(`/jobs/${job.id}/save`); } catch { /* noop */ }
  };

  const applied = job.applied || done;

  return (
    <div style={{ padding: "0 18px 18px" }}>
      <TopBar title="Вакансія" onBack={onBack} right={
        <button onClick={toggleSave} style={{ background: C.gray04, border: "none", borderRadius: 10, padding: 8 }}>
          <L.Heart size={20} color={job.saved ? C.danger : C.gray30} fill={job.saved ? C.danger : "none"} />
        </button>
      } />
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}><CompanyLogo url={job.logoUrl} fb={job.fb} size={68} /></div>
        <div style={{ fontSize: 24, fontWeight: 900, color: C.black, letterSpacing: -0.8 }}>{job.title}</div>
        <div style={{ fontSize: 14, color: C.gray50, marginTop: 3, fontWeight: 500 }}>{job.company}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 12 }}>
          <Pill bg={C.successLight} color={C.success} bold><L.Sparkles size={11} />{job.matchScore}% збіг</Pill>
          <Pill bg={job.transparency >= 85 ? C.successLight : C.yellowLight} color={job.transparency >= 85 ? C.success : C.black} bold><L.Shield size={10} />{job.transparency}% прозорість</Pill>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
        <Card style={{ textAlign: "center", marginBottom: 0, background: C.yellow, border: "none" }} padding={14}>
          <L.Wallet size={18} color={C.black} style={{ marginBottom: 4 }} />
          <div style={{ fontSize: 11, fontWeight: 900, color: C.black }}>{job.salary}</div>
        </Card>
        <Card style={{ textAlign: "center", marginBottom: 0 }} padding={14}>
          <L.MapPin size={18} color={C.gray50} style={{ marginBottom: 4 }} />
          <div style={{ fontSize: 11, fontWeight: 800, color: C.black }}>{job.location.split("·")[0].trim()}</div>
        </Card>
        <Card style={{ textAlign: "center", marginBottom: 0 }} padding={14}>
          <L.Clock size={18} color={C.gray50} style={{ marginBottom: 4 }} />
          <div style={{ fontSize: 11, fontWeight: 800, color: C.black }}>{job.posted}</div>
        </Card>
      </div>
      <Card>
        <div style={{ fontSize: 15, fontWeight: 900, color: C.black, marginBottom: 10, letterSpacing: -0.3 }}>Опис вакансії</div>
        <div style={{ fontSize: 13, color: C.gray70, lineHeight: 1.65, whiteSpace: "pre-line" }}>{job.description}</div>
      </Card>
      <Card>
        <div style={{ fontSize: 15, fontWeight: 900, color: C.black, marginBottom: 12, letterSpacing: -0.3 }}>Навички</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {job.tags.map(t => <span key={t} style={{ background: C.yellow, color: C.black, padding: "6px 13px", borderRadius: 999, fontSize: 12, fontWeight: 800 }}>{t}</span>)}
        </div>
      </Card>
      <Card>
        <div style={{ fontSize: 15, fontWeight: 900, color: C.black, marginBottom: 12, letterSpacing: -0.3 }}>Статистика</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {[
            { val: job.responses, label: "Відгуків" },
            { val: job.responseTime, label: "Відповідь" },
            { val: job.transparency + "%", label: "Прозорість" },
          ].map((s, i) => (
            <div key={i}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.black, letterSpacing: -0.5 }}>{s.val}</div>
              <div style={{ fontSize: 11, color: C.gray50, fontWeight: 600, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </Card>
      <JobChatButton chat={job.chat} />
      {applied ? (
        <div style={{ background: C.successLight, borderRadius: 10, padding: 15, textAlign: "center", fontSize: 14, fontWeight: 800, color: C.success, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <L.CheckCircle2 size={18} /> Відгук надіслано
        </div>
      ) : (
        <Btn full size="lg" leftIcon={L.Send} onClick={apply} disabled={applying}>
          {applying ? "Надсилаємо..." : "Відгукнутися"}
        </Btn>
      )}
    </div>
  );
}

/* ── root кандидата ── */
export default function CandidateApp({ user, setUser, onLogout }) {
  const [screen, setScreen] = useState("home");
  const [jobId, setJobId] = useState(null);
  const [searchQ, setSearchQ] = useState("");
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [unread, setUnread] = useState(0);
  const scrollRef = useRef(null);

  const loadJobs = () => get("/jobs").then(setJobs).catch(() => {});
  const loadApps = () => get("/applications").then(setApps).catch(() => {});
  useEffect(() => {
    loadJobs(); loadApps();
    get("/notifications").then(n => setUnread(n.filter(x => !x.read).length)).catch(() => {});
  }, []);

  const nav = (s, q) => { setScreen(s); setJobId(null); if (typeof q === "string") setSearchQ(q); scrollRef.current?.scrollTo(0, 0); };
  const open = (j) => { setJobId(j.id); setScreen("jobDetail"); scrollRef.current?.scrollTo(0, 0); };
  const back = () => { setJobId(null); setScreen("home"); scrollRef.current?.scrollTo(0, 0); };

  const main = ["home", "search", "apps", "salary", "profile"];
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 500;

  const phoneStyle = isMobile
    ? { width: "100vw", height: "100vh", borderRadius: 0, boxShadow: "none" }
    : { width: 390, height: 844, borderRadius: 48, boxShadow: "0 0 0 10px #222, 0 0 0 13px #444, 0 30px 80px rgba(0,0,0,0.6)" };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: isMobile ? C.white : C.black, padding: isMobile ? 0 : 20 }}>
      <div style={{ background: C.white, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative", ...phoneStyle }}>
        {!isMobile && <StatusBar />}
        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", overflowX: "hidden", background: C.white, WebkitOverflowScrolling: "touch" }}>
          {screen === "home" && <CandHome jobs={jobs} unread={unread} onNavigate={nav} onOpenJob={open} onLogout={onLogout} />}
          {screen === "search" && <CandSearch key={searchQ} initialQ={searchQ} onOpenJob={open} />}
          {screen === "apps" && <CandApps />}
          {screen === "salary" && <CandSalary />}
          {screen === "profile" && <CandProfile user={user} setUser={setUser} apps={apps} onNavigate={nav} onLogout={onLogout} />}
          {screen === "notifications" && <CandNotif onBack={back} onRead={() => setUnread(0)} />}
          {screen === "resume" && <CandResume user={user} setUser={setUser} onBack={back} />}
          {screen === "merch" && <CandMerch onBack={back} />}
          {screen === "transparency" && <CandTransparency onBack={back} />}
          {screen === "jobDetail" && jobId && <CandJobDetail jobId={jobId} onBack={back} onApplied={() => { loadJobs(); loadApps(); }} />}
        </div>
        {main.includes(screen) && <BottomNav active={screen} onNavigate={nav} />}
        {!isMobile && (
          <div style={{ display: "flex", justifyContent: "center", paddingBottom: 8, background: C.white }}>
            <div style={{ width: 140, height: 5, background: C.black, borderRadius: 3, opacity: 0.25 }} />
          </div>
        )}
      </div>
    </div>
  );
}
