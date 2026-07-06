/* Початкові дані платформи (сіється при першому запуску) */
import bcrypt from "bcryptjs";

const logo = d => `https://logo.clearbit.com/${d}`;
const hoursAgo = h => new Date(Date.now() - h * 3600e3).toISOString();
const daysAgo = d => hoursAgo(d * 24);
const hash = p => bcrypt.hashSync(p, 8);

export function seed() {
  const users = [
    { id: 1, role: "seeker", email: "candidate@jobsite.ua", password: hash("demo1234"),
      name: "Олеш Шатілов", headline: "Продукт та технології", location: "Україна",
      skills: ["React", "TypeScript", "Node.js", "Figma", "SQL", "Python"],
      resume: null, expectedSalary: 90, createdAt: daysAgo(40) },
    { id: 2, role: "employer", email: "employer@jobsite.ua", password: hash("demo1234"),
      name: "Ганна Романюк", company: "Ajax Systems", companyLogo: logo("ajax.systems"), fb: "AJ",
      plan: "Pro", createdAt: daysAgo(60) },
    // Кандидати, які вже відгукнулись на вакансії Ajax (для воронки)
    ...[
      ["Олена Ковальчук", "ОК"], ["Дмитро Павленко", "ДП"], ["Марина Бойко", "МБ"],
      ["Віктор Мельник", "ВМ"], ["Катерина Левченко", "КЛ"], ["Ігор Шевченко", "ІШ"],
      ["Анна Дяченко", "АД"], ["Олег Ткаченко", "ОТ"],
    ].map(([name, av], i) => ({
      id: 10 + i, role: "seeker", email: `seeker${i + 1}@example.com`, password: hash("demo1234"),
      name, headline: "Frontend розробник", location: i === 1 ? "Львів" : "Київ",
      skills: ["React", "TypeScript"], resume: null, createdAt: daysAgo(30),
    })),
  ];

  const companies = [
    { id: 1, name: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", score: 94, reviews: 187, salaryOpen: true, responseTime: "3 год", pros: "Інновації, remote, навчання", ownerId: 2 },
    { id: 2, name: "Genesis", logoUrl: logo("gen.tech"), fb: "GN", score: 93, reviews: 312, salaryOpen: true, responseTime: "5 год", pros: "Культура, зростання, продукти" },
    { id: 3, name: "Glovo", logoUrl: logo("glovoapp.com"), fb: "GL", score: 92, reviews: 245, salaryOpen: true, responseTime: "1 год", pros: "Швидкість, гнучкість" },
    { id: 4, name: "Нова Пошта", logoUrl: logo("novaposhta.ua"), fb: "НП", score: 90, reviews: 678, salaryOpen: true, responseTime: "4 год", pros: "Масштаб, стабільність, бренд" },
    { id: 5, name: "Rozetka", logoUrl: logo("rozetka.com.ua"), fb: "RZ", score: 88, reviews: 567, salaryOpen: true, responseTime: "6 год", pros: "Стабільність, бренд, бенефіти" },
    { id: 6, name: "ПриватБанк", logoUrl: logo("privatbank.ua"), fb: "ПБ", score: 79, reviews: 890, salaryOpen: false, responseTime: "10 год", pros: "Масштаб, стабільність" },
    { id: 7, name: "EPAM", logoUrl: logo("epam.com"), fb: "EP", score: 82, reviews: 421, salaryOpen: true, responseTime: "8 год", pros: "Навчання, проєкти, англійська" },
    { id: 8, name: "Uklon", logoUrl: logo("uklon.com.ua"), fb: "UK", score: 86, reviews: 132, salaryOpen: true, responseTime: "2 год", pros: "Продукт, темп, свобода" },
  ];

  const J = (o) => ({
    status: "active", hot: false, views: Math.floor(200 + Math.random() * 700),
    chat: { enabled: false, type: "telegram", handle: "", label: "" },
    description: "Ми шукаємо досвідченого спеціаліста для роботи над продуктами компанії. Ви будете працювати в команді з 5-7 осіб, брати участь у плануванні спринтів та перевірці коду. Пропонуємо гнучкий графік, можливість віддаленої роботи та конкурентну компенсацію.",
    ...o,
  });

  const jobs = [
    J({ id: 1, ownerId: null, companyId: 1, title: "Frontend розробник", company: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", location: "Київ · Віддалено", salaryMin: 55, salaryMax: 80, createdAt: hoursAgo(2), responseTime: "~3 год", tags: ["React", "TypeScript", "IoT"], hot: true, transparency: 94, experience: "3-5 років", chat: { enabled: true, type: "telegram", handle: "ajax_hr", label: "Написати HR" } }),
    J({ id: 2, ownerId: null, companyId: 5, title: "Продакт-менеджер", company: "Rozetka", logoUrl: logo("rozetka.com.ua"), fb: "RZ", location: "Київ · Офіс", salaryMin: 60, salaryMax: 90, createdAt: hoursAgo(4), responseTime: "~6 год", tags: ["Agile", "Аналітика", "E-com"], transparency: 88, experience: "3-5 років", chat: { enabled: true, type: "whatsapp", handle: "380501234567", label: "Чат з рекрутером" } }),
    J({ id: 3, ownerId: null, companyId: 3, title: "Кур'єр", company: "Glovo", logoUrl: logo("glovoapp.com"), fb: "GL", location: "Львів · Офлайн", salaryMin: 18, salaryMax: 28, createdAt: daysAgo(1), responseTime: "~1 год", tags: ["Доставка", "Гнучкий графік"], transparency: 92, experience: "Без досвіду" }),
    J({ id: 4, ownerId: null, companyId: 6, title: "Аналітик даних", company: "ПриватБанк", logoUrl: logo("privatbank.ua"), fb: "ПБ", location: "Дніпро · Гібрид", salaryMin: 45, salaryMax: 60, createdAt: hoursAgo(3), responseTime: "~10 год", tags: ["SQL", "Python", "Tableau"], hot: true, transparency: 79, experience: "1-3 роки", chat: { enabled: true, type: "telegram", handle: "privatbank_careers", label: "Написати нам" } }),
    J({ id: 5, ownerId: null, companyId: 4, title: "Оператор контакт-центру", company: "Нова Пошта", logoUrl: logo("novaposhta.ua"), fb: "НП", location: "Харків · Офіс", salaryMin: 16, salaryMax: 22, createdAt: hoursAgo(5), responseTime: "~4 год", tags: ["Комунікації", "CRM"], transparency: 90, experience: "Без досвіду" }),
    J({ id: 6, ownerId: null, companyId: 2, title: "UX/UI дизайнер", company: "Genesis", logoUrl: logo("gen.tech"), fb: "GN", location: "Київ · Віддалено", salaryMin: 50, salaryMax: 75, createdAt: daysAgo(1), responseTime: "~5 год", tags: ["Figma", "Дослідження", "Мобайл"], transparency: 93, experience: "3-5 років", chat: { enabled: true, type: "viber", handle: "380931112233", label: "Задати питання" } }),
    J({ id: 7, ownerId: null, companyId: 8, title: "Водій", company: "Uklon", logoUrl: logo("uklon.com.ua"), fb: "UK", location: "Одеса · Офлайн", salaryMin: 20, salaryMax: 40, createdAt: hoursAgo(8), responseTime: "~2 год", tags: ["Авто", "Вільний графік"], transparency: 86, experience: "1-3 роки" }),
    J({ id: 8, ownerId: null, companyId: 7, title: "Java розробник", company: "EPAM", logoUrl: logo("epam.com"), fb: "EP", location: "Київ · Гібрид", salaryMin: 70, salaryMax: 110, createdAt: hoursAgo(6), responseTime: "~8 год", tags: ["Java", "Spring", "Microservices"], hot: true, transparency: 82, experience: "5+ років", chat: { enabled: true, type: "telegram", handle: "epam_jobs", label: "Чат рекрутера" } }),
    // Вакансії демо-роботодавця (Ajax Systems)
    J({ id: 101, ownerId: 2, companyId: 1, title: "Senior Frontend розробник", company: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", location: "Київ · Віддалено", salaryMin: 80, salaryMax: 120, createdAt: daysAgo(3), responseTime: "~3 год", tags: ["React", "TypeScript", "Next.js", "Redux"], hot: true, transparency: 94, experience: "5+ років", views: 892, chat: { enabled: true, type: "telegram", handle: "ajax_hr", label: "Написати рекрутеру" } }),
    J({ id: 102, ownerId: 2, companyId: 1, title: "Продакт-менеджер", company: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", location: "Київ · Офіс", salaryMin: 60, salaryMax: 90, createdAt: daysAgo(5), responseTime: "~4 год", tags: ["Agile", "Продукт", "Аналітика"], transparency: 94, experience: "3-5 років", views: 654, chat: { enabled: true, type: "whatsapp", handle: "380501234567", label: "Чат з HR" } }),
    J({ id: 103, ownerId: 2, companyId: 1, title: "QA Engineer", company: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", location: "Віддалено", salaryMin: 45, salaryMax: 70, createdAt: daysAgo(7), responseTime: "~3 год", tags: ["QA", "Automation", "Cypress"], transparency: 94, experience: "1-3 роки", views: 412 }),
    J({ id: 104, ownerId: 2, companyId: 1, title: "UX/UI дизайнер", company: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", location: "Київ · Гібрид", salaryMin: 50, salaryMax: 75, createdAt: daysAgo(14), responseTime: "~5 год", tags: ["Figma", "UI", "Дослідження"], transparency: 94, experience: "3-5 років", status: "paused", views: 538, chat: { enabled: true, type: "viber", handle: "380931112233", label: "Задати питання" } }),
    J({ id: 105, ownerId: 2, companyId: 1, title: "DevOps Engineer", company: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", location: "Віддалено", salaryMin: 90, salaryMax: 130, createdAt: daysAgo(21), responseTime: "~3 год", tags: ["AWS", "Kubernetes", "CI/CD"], transparency: 94, experience: "5+ років", status: "closed", views: 298 }),
  ];

  const A = (id, seekerId, jobId, status, fitScore, o) => ({
    id, seekerId, jobId, status, fitScore,
    events: [{ time: o.appliedAt, text: "Відгук на вакансію" }],
    ...o,
  });

  const applications = [
    // Воронка вакансії 101 (Senior Frontend, Ajax)
    A(1, 10, 101, "new", 94, { appliedAt: hoursAgo(2), experience: "5 років", skills: ["React", "TypeScript", "Next.js", "Redux"], salary: "90K ₴", lastCompany: "SoftServe", matchReasons: ["React +7 років досвіду", "TypeScript на всіх проєктах", "Працювала в продуктових IT"] }),
    A(2, 11, 101, "new", 89, { appliedAt: hoursAgo(4), experience: "4 роки", skills: ["React", "Vue", "JavaScript"], salary: "85K ₴", lastCompany: "Grammarly", matchReasons: ["React 4 роки", "Львів — відповідає remote", "Сильний JavaScript"] }),
    A(3, 12, 101, "screening", 82, { appliedAt: daysAgo(1), experience: "3 роки", skills: ["React", "TypeScript", "CSS"], salary: "75K ₴", lastCompany: "MacPaw", matchReasons: ["3 роки React", "Знає TypeScript"] }),
    A(4, 13, 101, "screening", 78, { appliedAt: daysAgo(1), experience: "6 років", skills: ["Angular", "TypeScript", "RxJS"], salary: "95K ₴", lastCompany: "EPAM", matchReasons: ["6 років досвіду", "Сильна TypeScript база"] }),
    A(5, 14, 101, "interview", 91, { appliedAt: daysAgo(3), experience: "5 років", skills: ["React", "TypeScript", "GraphQL"], salary: "88K ₴", lastCompany: "Genesis", matchReasons: ["React + GraphQL", "Продуктовий досвід"] }),
    A(6, 15, 101, "interview", 87, { appliedAt: daysAgo(4), experience: "4 роки", skills: ["React", "TypeScript", "Node.js"], salary: "82K ₴", lastCompany: "Ajax Systems", matchReasons: ["Full-stack досвід", "Знайомий з доменом"] }),
    A(7, 16, 101, "offer", 93, { appliedAt: daysAgo(7), experience: "6 років", skills: ["React", "TypeScript", "AWS"], salary: "100K ₴", lastCompany: "Preply", matchReasons: ["6 років React", "AWS інтеграції"] }),
    A(8, 17, 101, "hired", 85, { appliedAt: daysAgo(14), experience: "5 років", skills: ["React", "TypeScript"], salary: "90K ₴", lastCompany: "Depositphotos", matchReasons: ["Відповідає стеку"] }),
    // Відгуки демо-кандидата
    A(20, 1, 1, "screening", 96, { appliedAt: hoursAgo(6), experience: "3+ роки", skills: ["React", "TypeScript"], salary: "80K ₴", lastCompany: "—", matchReasons: ["React", "TypeScript"], note: "HR переглянув резюме" }),
    A(21, 1, 2, "interview", 89, { appliedAt: daysAgo(1), experience: "3+ роки", skills: ["Аналітика"], salary: "80K ₴", lastCompany: "—", matchReasons: ["Продуктовий досвід"], note: "Інтерв'ю заплановано" }),
    A(22, 1, 6, "new", 87, { appliedAt: daysAgo(2), experience: "3+ роки", skills: ["Figma"], salary: "70K ₴", lastCompany: "—", matchReasons: ["Figma"] }),
    A(23, 1, 4, "screening", 92, { appliedAt: daysAgo(3), experience: "3+ роки", skills: ["SQL", "Python"], salary: "60K ₴", lastCompany: "—", matchReasons: ["SQL", "Python"], note: "Очікуйте зворотний зв'язок" }),
  ];

  const giveaways = [
    { id: 1, company: "Ajax Systems", logoUrl: logo("ajax.systems"), fb: "AJ", prize: "Фірмова худі + стікерпак", participants: 342, endsIn: "2 дні", entrants: [] },
    { id: 2, company: "Genesis", logoUrl: logo("gen.tech"), fb: "GN", prize: "Рюкзак Genesis + пляшка", participants: 218, endsIn: "5 днів", entrants: [1] },
    { id: 3, company: "Rozetka", logoUrl: logo("rozetka.com.ua"), fb: "RZ", prize: "Подарунковий сертифікат 2000 ₴", participants: 891, endsIn: "1 день", entrants: [] },
    { id: 4, company: "EPAM", logoUrl: logo("epam.com"), fb: "EP", prize: "Мерч-бокс: футболка + кепка + шопер", participants: 156, endsIn: "4 дні", entrants: [] },
    { id: 5, company: "Нова Пошта", logoUrl: logo("novaposhta.ua"), fb: "НП", prize: "Термокухоль + блокнот", participants: 412, endsIn: "3 дні", entrants: [1] },
  ];

  const notifications = [
    { id: 1, userId: 1, type: "match", text: "Нова вакансія підходить на 96%: Frontend розробник в Ajax Systems", createdAt: hoursAgo(0.05), read: false },
    { id: 2, userId: 1, type: "response", text: "Ajax Systems переглянули ваше резюме", createdAt: hoursAgo(1), read: false },
    { id: 3, userId: 1, type: "interview", text: "Запрошення на інтерв'ю від Rozetka", createdAt: hoursAgo(3), read: false },
    { id: 4, userId: 1, type: "merch", text: "Розіграш мерчу від Genesis — ви учасник!", createdAt: hoursAgo(5), read: false },
    { id: 5, userId: 1, type: "salary", text: "Зарплатний огляд за місяць оновлено", createdAt: daysAgo(1), read: true },
  ];

  const salaries = [
    { role: "Java розробник", min: 50, max: 110, median: 78, count: 198 },
    { role: "Продакт-менеджер", min: 40, max: 90, median: 62, count: 156 },
    { role: "Frontend розробник", min: 35, max: 80, median: 55, count: 234 },
    { role: "UX/UI дизайнер", min: 35, max: 75, median: 50, count: 142 },
    { role: "Аналітик даних", min: 30, max: 60, median: 42, count: 189 },
    { role: "Кур'єр / Доставка", min: 14, max: 30, median: 20, count: 312 },
  ];

  return { users, companies, jobs, applications, giveaways, notifications, salaries, savedJobs: [] };
}
