/* Кабінет роботодавця — desktop dashboard + адаптивна мобільна версія */
import { createContext, useContext, useEffect, useState } from "react";
import { C, L, SHADOW, CompanyLogo, Pill, Btn, Card, Switch, Stat, Field, inputStyle, MESSENGER, JobChatButton } from "./ui.jsx";
import { get, post, patch } from "./api.js";

/* ── responsive ── */
const MobileCtx = createContext(false);
const useMobile = () => useContext(MobileCtx);

function useIsMobile(bp = 900) {
  const [m, setM] = useState(typeof window !== "undefined" && window.innerWidth <= bp);
  useEffect(() => {
    const h = () => setM(window.innerWidth <= bp);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, [bp]);
  return m;
}

const NAV_ITEMS = [
  { id: "dashboard", icon: L.LayoutDashboard, label: "Дашборд" },
  { id: "jobs", icon: L.Briefcase, label: "Вакансії" },
  { id: "pipeline", icon: L.Users, label: "Кандидати" },
  { id: "post", icon: L.Plus, label: "Нова вакансія", highlight: true },
  { id: "analytics", icon: L.BarChart3, label: "Аналітика" },
  { id: "brand", icon: L.Sparkles, label: "Brand Studio" },
  { id: "messages", icon: L.MessageSquare, label: "Повідомлення" },
];

function MobileHeader({ user, onOpenMenu }) {
  return (
    <div style={{
      position: "sticky", top: 0, zIndex: 40, background: C.black, color: C.white,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 16px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: -0.8 }}>
          Jobsite<span style={{ color: C.yellow }}>.</span>
        </div>
        <Pill bg={C.yellow} color={C.black} bold small>BIZ</Pill>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, color: C.black }}>
          {user.fb || user.company?.slice(0, 2).toUpperCase()}
        </div>
        <button onClick={onOpenMenu} style={{ background: C.gray90, border: "none", borderRadius: 10, padding: 9, display: "flex" }}>
          <L.MoreHorizontal size={18} color={C.white} />
        </button>
      </div>
    </div>
  );
}

function MobileMenu({ user, active, counts, onNavigate, onLogout, onClose }) {
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 70, animation: "fadeIn 0.2s ease-out" }} />
      <div className="slide-in" style={{
        position: "fixed", top: 0, left: 0, bottom: 0, width: "min(300px, 85vw)",
        background: C.black, color: C.white, zIndex: 71, padding: "24px 16px",
        display: "flex", flexDirection: "column", gap: 4, overflowY: "auto",
      }}>
        <div style={{ padding: "0 10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: -0.8 }}>
            Jobsite<span style={{ color: C.yellow }}>.</span>
          </div>
          <button onClick={onClose} style={{ background: C.gray90, border: "none", borderRadius: 10, padding: 8, display: "flex" }}>
            <L.X size={16} color={C.white} />
          </button>
        </div>
        {NAV_ITEMS.map(it => {
          const Icon = it.icon, on = active === it.id;
          const badge = it.id === "jobs" ? counts.jobs : it.id === "pipeline" ? counts.candidates : 0;
          return (
            <button key={it.id} onClick={() => { onNavigate(it.id); onClose(); }} style={{
              background: it.highlight ? C.yellow : on ? C.gray90 : "transparent",
              color: it.highlight ? C.black : on ? C.white : C.gray30,
              border: "none", borderRadius: 10, padding: "13px 14px",
              fontSize: 14, fontWeight: it.highlight ? 800 : on ? 700 : 600,
              display: "flex", alignItems: "center", gap: 12, textAlign: "left", width: "100%",
              marginTop: it.highlight ? 8 : 0, marginBottom: it.highlight ? 8 : 0,
            }}>
              <Icon size={17} color={it.highlight ? C.black : on ? C.yellow : C.gray30} />
              <span style={{ flex: 1 }}>{it.label}</span>
              {badge > 0 && <Pill bg={on ? C.yellow : C.gray90} color={on ? C.black : C.gray30} bold small>{badge}</Pill>}
            </button>
          );
        })}
        <div style={{ flex: 1 }} />
        <div style={{ padding: "14px 10px", borderTop: `1px solid ${C.gray90}` }}>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>{user.company}</div>
          <button onClick={onLogout} style={{ width: "100%", background: "transparent", color: C.gray30, border: `1px solid ${C.gray90}`, borderRadius: 10, padding: "10px 12px", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <L.LogOut size={14} /> Вийти
          </button>
        </div>
      </div>
    </>
  );
}

/* ── sidebar ── */
function EmpSidebar({ user, active, counts, onNavigate, onLogout }) {
  const items = [
    { id: "dashboard", icon: L.LayoutDashboard, label: "Дашборд" },
    { id: "jobs", icon: L.Briefcase, label: "Вакансії", badge: counts.jobs },
    { id: "pipeline", icon: L.Users, label: "Кандидати", badge: counts.candidates },
    { id: "post", icon: L.Plus, label: "Нова вакансія", highlight: true },
    { id: "analytics", icon: L.BarChart3, label: "Аналітика" },
    { id: "brand", icon: L.Sparkles, label: "Brand Studio" },
    { id: "messages", icon: L.MessageSquare, label: "Повідомлення" },
  ];
  return (
    <aside style={{
      width: 244, flexShrink: 0, background: C.black, color: C.white,
      padding: "24px 16px", display: "flex", flexDirection: "column", gap: 4,
      height: "100vh", position: "sticky", top: 0,
    }}>
      <div style={{ padding: "0 10px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: -0.8 }}>
          Jobsite<span style={{ color: C.yellow }}>.</span>
        </div>
        <Pill bg={C.yellow} color={C.black} bold small>BIZ</Pill>
      </div>

      <div style={{ fontSize: 10, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, padding: "8px 10px 6px" }}>Навігація</div>

      {items.map(it => {
        const Icon = it.icon, on = active === it.id;
        if (it.highlight) {
          return (
            <button key={it.id} onClick={() => onNavigate(it.id)} className="btn-yellow hoverable" style={{
              background: C.yellow, color: C.black, border: "none", borderRadius: 10,
              padding: "11px 14px", fontSize: 13, fontWeight: 800,
              display: "flex", alignItems: "center", gap: 10, marginTop: 8, marginBottom: 12,
            }}>
              <Icon size={16} /> {it.label}
            </button>
          );
        }
        return (
          <button key={it.id} onClick={() => onNavigate(it.id)} className="hoverable" style={{
            background: on ? C.gray90 : "transparent",
            color: on ? C.white : C.gray30,
            border: "none", borderRadius: 10,
            padding: "10px 14px", fontSize: 13, fontWeight: on ? 700 : 600,
            display: "flex", alignItems: "center", gap: 10, textAlign: "left", width: "100%",
          }}>
            <Icon size={16} color={on ? C.yellow : C.gray30} />
            <span style={{ flex: 1 }}>{it.label}</span>
            {it.badge > 0 && <Pill bg={on ? C.yellow : C.gray90} color={on ? C.black : C.gray30} bold small>{it.badge}</Pill>}
          </button>
        );
      })}

      <div style={{ flex: 1 }} />

      <div style={{ padding: "12px 10px", borderTop: `1px solid ${C.gray90}`, marginTop: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 900, color: C.black }}>
            {user.fb || user.company?.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.white, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.company}</div>
            <div style={{ fontSize: 11, color: C.gray50 }}>{user.plan || "Standard"}</div>
          </div>
        </div>
        <button onClick={onLogout} className="hoverable" style={{ width: "100%", background: "transparent", color: C.gray30, border: `1px solid ${C.gray90}`, borderRadius: 10, padding: "8px 12px", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <L.LogOut size={13} /> Вийти
        </button>
      </div>
    </aside>
  );
}

function EmpHeader({ title, subtitle, actions }) {
  const isMobile = useMobile();
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: isMobile ? "stretch" : "center", marginBottom: isMobile ? 20 : 28, flexDirection: isMobile ? "column" : "row", gap: isMobile ? 14 : 0 }}>
      <div>
        <div style={{ fontSize: isMobile ? 24 : 30, fontWeight: 900, color: C.black, letterSpacing: -1.2, lineHeight: 1.1 }}>{title}</div>
        {subtitle && <div style={{ fontSize: isMobile ? 13 : 14, color: C.gray50, marginTop: 6, fontWeight: 500 }}>{subtitle}</div>}
      </div>
      {actions && <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{actions}</div>}
    </div>
  );
}

/* ── дашборд ── */
function EmpDashboard({ user, stats, candidates, onNavigate }) {
  const isMobile = useMobile();
  if (!stats) return <div style={{ color: C.gray50, padding: 40 }}>Завантаження...</div>;
  const activeJobs = stats.jobs.filter(j => j.status === "active");
  return (
    <>
      <EmpHeader
        title={`Вітаємо, ${user.company} 👋`}
        subtitle="Ось що відбувається з вашими вакансіями сьогодні"
        actions={[
          <Btn key={2} size="md" leftIcon={L.Plus} onClick={() => onNavigate("post")}>Нова вакансія</Btn>,
        ]}
      />

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: isMobile ? 10 : 16, marginBottom: isMobile ? 20 : 28 }}>
        <Stat label="Активні вакансії" value={stats.activeJobs} icon={L.Briefcase} accent={C.yellowLight} />
        <Stat label="Кандидати" value={stats.totalCandidates} delta={stats.newToday ? `+${stats.newToday} за 24 год` : undefined} icon={L.UserPlus} accent={C.successLight} />
        <Stat label="Інтерв'ю в процесі" value={stats.interviews} icon={L.Calendar} accent={C.infoLight} />
        <Stat label="Перегляди вакансій" value={stats.views.toLocaleString()} icon={L.Eye} accent={C.purpleLight} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.6fr 1fr", gap: 20, marginBottom: 20 }}>
        <Card padding={22} style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4 }}>Воронка найму</div>
              <div style={{ fontSize: 12, color: C.gray50, marginTop: 2 }}>Всі активні вакансії · весь час</div>
            </div>
          </div>
          {stats.funnel.map((f, i) => {
            const width = Math.max(i === 0 ? 100 : (f.count / (stats.funnel[0].count || 1)) * 100, 6);
            return (
              <div key={i} style={{ marginBottom: i < stats.funnel.length - 1 ? 12 : 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: C.black }}>{f.stage}</span>
                  <span style={{ fontSize: 12, color: C.gray50, fontWeight: 600 }}>{f.count} · {f.pct}%</span>
                </div>
                <div style={{ height: 10, background: C.gray04, borderRadius: 5, overflow: "hidden" }}>
                  <div style={{ width: `${width}%`, height: "100%", background: i < 2 ? C.yellow : C.black, transition: "width 0.6s" }} />
                </div>
              </div>
            );
          })}
        </Card>

        <Card padding={22} style={{ marginBottom: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4, marginBottom: 4 }}>ТОП-кандидати</div>
          <div style={{ fontSize: 12, color: C.gray50, marginBottom: 18 }}>За AI fit-score</div>
          {candidates.slice(0, 5).map(c => (
            <div key={c.id} className="hoverable" onClick={() => onNavigate("pipeline")} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderBottom: `1px solid ${C.gray08}`, cursor: "pointer" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, color: C.black, flexShrink: 0 }}>{c.avatar}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: C.black, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                <div style={{ fontSize: 11, color: C.gray50, fontWeight: 500 }}>{c.experience} · {c.location}</div>
              </div>
              <div style={{
                padding: "3px 9px", borderRadius: 6,
                background: c.fitScore >= 90 ? C.yellow : c.fitScore >= 80 ? C.yellowLight : C.gray04,
                color: C.black, fontSize: 12, fontWeight: 900, letterSpacing: -0.3,
              }}>{c.fitScore}</div>
            </div>
          ))}
          <button onClick={() => onNavigate("pipeline")} className="btn-ghost hoverable" style={{ marginTop: 14, width: "100%", background: "transparent", border: "none", color: C.black, fontSize: 13, fontWeight: 800, padding: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            Уся воронка <L.ArrowRight size={14} />
          </button>
        </Card>
      </div>

      <Card padding={22}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4 }}>Активні вакансії</div>
            <div style={{ fontSize: 12, color: C.gray50, marginTop: 2 }}>{activeJobs.length} активних · {stats.totalCandidates} кандидатів</div>
          </div>
          <Btn variant="ghost" size="sm" rightIcon={L.ArrowRight} onClick={() => onNavigate("jobs")}>Усі</Btn>
        </div>
        {!isMobile && (
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 12, fontSize: 11, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, padding: "0 0 12px", borderBottom: `1px solid ${C.gray08}` }}>
            <div>Позиція</div><div>Статус</div><div>Відгуки</div><div>Fit avg</div><div>Сьогодні</div>
          </div>
        )}
        {activeJobs.map(j => isMobile ? (
          <div key={j.id} style={{ padding: "13px 0", borderBottom: `1px solid ${C.gray08}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: C.black, letterSpacing: -0.2 }}>{j.title}</div>
                <div style={{ fontSize: 11, color: C.gray50, marginTop: 2 }}>{j.location} · {j.salary}</div>
              </div>
              <Pill bg={C.successLight} color={C.success} bold>Активна</Pill>
            </div>
            <div style={{ display: "flex", gap: 14, fontSize: 12, color: C.gray50, fontWeight: 600 }}>
              <span><strong style={{ color: C.black }}>{j.applicants}</strong> відгуків</span>
              <span>fit <strong style={{ color: C.black }}>{j.fitAvg || "—"}</strong></span>
              <span style={{ color: j.newToday > 0 ? C.success : C.gray50 }}>+{j.newToday} сьогодні</span>
            </div>
          </div>
        ) : (
          <div key={j.id} className="hoverable" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 12, alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${C.gray08}` }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.black, letterSpacing: -0.2 }}>{j.title}</div>
              <div style={{ fontSize: 11, color: C.gray50, marginTop: 2 }}>{j.location} · {j.salary}</div>
            </div>
            <div><Pill bg={C.successLight} color={C.success} bold>Активна</Pill></div>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.black }}>{j.applicants}</div>
            <div>
              <div style={{ display: "inline-flex", padding: "3px 8px", background: j.fitAvg >= 75 ? C.successLight : C.yellowLight, color: j.fitAvg >= 75 ? C.success : C.black, borderRadius: 6, fontSize: 12, fontWeight: 900 }}>{j.fitAvg || "—"}</div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: j.newToday > 0 ? C.success : C.gray50 }}>+{j.newToday}</div>
          </div>
        ))}
      </Card>
    </>
  );
}

/* ── вакансії ── */
function EmpJobs({ stats, onNavigate, onChanged }) {
  const isMobile = useMobile();
  const [filter, setFilter] = useState("all");
  const [chatJob, setChatJob] = useState(null);
  if (!stats) return null;
  const jobs = stats.jobs;
  const filtered = filter === "all" ? jobs : jobs.filter(j => j.status === filter);
  const statusMap = {
    active: { bg: C.successLight, color: C.success, label: "Активна" },
    paused: { bg: C.yellowLight, color: C.black, label: "Пауза" },
    closed: { bg: C.gray04, color: C.gray70, label: "Закрита" },
  };
  const cycleStatus = async (j) => {
    const next = j.status === "active" ? "paused" : j.status === "paused" ? "active" : "active";
    await patch(`/jobs/${j.id}`, { status: next });
    onChanged();
  };
  return (
    <>
      <EmpHeader
        title="Вакансії"
        subtitle={`${jobs.length} вакансій · ${stats.totalCandidates} кандидатів`}
        actions={[<Btn key={1} size="md" leftIcon={L.Plus} onClick={() => onNavigate("post")}>Нова вакансія</Btn>]}
      />
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {[
          { id: "all", label: "Усі", count: jobs.length },
          { id: "active", label: "Активні", count: jobs.filter(j => j.status === "active").length },
          { id: "paused", label: "Пауза", count: jobs.filter(j => j.status === "paused").length },
          { id: "closed", label: "Закриті", count: jobs.filter(j => j.status === "closed").length },
        ].map(t => (
          <button key={t.id} onClick={() => setFilter(t.id)} className="hoverable" style={{
            background: filter === t.id ? C.black : C.white, color: filter === t.id ? C.white : C.gray70,
            border: `1px solid ${filter === t.id ? C.black : C.gray08}`, borderRadius: 999,
            padding: "8px 16px", fontSize: 13, fontWeight: 700,
          }}>{t.label} <span style={{ opacity: 0.6, marginLeft: 4 }}>{t.count}</span></button>
        ))}
      </div>

      {isMobile ? (
        <>
          {filtered.map(j => {
            const s = statusMap[j.status];
            const m = MESSENGER[j.chat?.type] || MESSENGER.telegram;
            const Icon = L[m.icon] || L.MessageCircle;
            return (
              <Card key={j.id} padding={16}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: C.black, letterSpacing: -0.2 }}>{j.title}</div>
                    <div style={{ fontSize: 12, color: C.gray50, marginTop: 3 }}>{j.location} · {j.salary}</div>
                  </div>
                  <button onClick={() => cycleStatus(j)} style={{ background: "none", border: "none", padding: 0, flexShrink: 0 }}>
                    <Pill bg={s.bg} color={s.color} bold>{s.label}</Pill>
                  </button>
                </div>
                <div style={{ display: "flex", gap: 14, fontSize: 12, color: C.gray50, fontWeight: 600, marginBottom: 12, flexWrap: "wrap" }}>
                  <span><L.Eye size={11} style={{ verticalAlign: -1 }} /> {(j.views || 0).toLocaleString()}</span>
                  <span><strong style={{ color: C.black }}>{j.applicants}</strong> відгуків{j.newToday > 0 && <span style={{ color: C.success }}> +{j.newToday}</span>}</span>
                  <span>fit <strong style={{ color: C.black }}>{j.fitAvg || "—"}</strong></span>
                  <span>{j.posted}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Btn size="sm" variant="outline" leftIcon={L.Users} onClick={() => onNavigate("pipeline", j.id)}>Кандидати</Btn>
                  <button onClick={() => setChatJob(j)} className="hoverable" style={{ background: j.chat?.enabled ? C.yellowLight : C.gray04, border: "none", borderRadius: 8, padding: "8px 10px", display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: C.gray90 }}>
                    <Icon size={13} color={j.chat?.enabled ? m.color : C.gray50} /> Чат
                  </button>
                  <div style={{ flex: 1 }} />
                  <Switch on={j.chat?.enabled} onToggle={async () => { await patch(`/jobs/${j.id}`, { chat: { enabled: !j.chat?.enabled } }); onChanged(); }} />
                </div>
              </Card>
            );
          })}
        </>
      ) : (
      <Card padding={0}>
        <div style={{ display: "grid", gridTemplateColumns: "2.2fr 1fr 1fr 1fr 1fr 1fr 1.1fr auto", gap: 14, fontSize: 11, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, padding: "16px 20px", borderBottom: `1px solid ${C.gray08}` }}>
          <div>Позиція</div><div>Статус</div><div>Перегляди</div><div>Відгуки</div><div>Fit avg</div><div>Опубліковано</div><div>Чат</div><div></div>
        </div>
        {filtered.map((j, i) => {
          const s = statusMap[j.status];
          const m = MESSENGER[j.chat?.type] || MESSENGER.telegram;
          const Icon = L[m.icon] || L.MessageCircle;
          return (
            <div key={j.id} className="hoverable" style={{
              display: "grid", gridTemplateColumns: "2.2fr 1fr 1fr 1fr 1fr 1fr 1.1fr auto", gap: 14,
              alignItems: "center", padding: "18px 20px",
              borderBottom: i === filtered.length - 1 ? "none" : `1px solid ${C.gray08}`,
            }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: C.black, letterSpacing: -0.2 }}>{j.title}</div>
                <div style={{ fontSize: 12, color: C.gray50, marginTop: 3 }}>{j.location} · {j.salary}</div>
              </div>
              <div>
                <button onClick={() => cycleStatus(j)} title="Змінити статус" style={{ background: "none", border: "none", padding: 0 }}>
                  <Pill bg={s.bg} color={s.color} bold>{s.label}</Pill>
                </button>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.gray90 }}>{(j.views || 0).toLocaleString()}</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.black }}>
                {j.applicants}
                {j.newToday > 0 && <span style={{ fontSize: 11, color: C.success, marginLeft: 4, fontWeight: 700 }}>+{j.newToday}</span>}
              </div>
              <div>
                <div style={{ display: "inline-flex", padding: "3px 8px", background: j.fitAvg >= 75 ? C.successLight : C.yellowLight, color: j.fitAvg >= 75 ? C.success : C.black, borderRadius: 6, fontSize: 12, fontWeight: 900 }}>{j.fitAvg || "—"}</div>
              </div>
              <div style={{ fontSize: 12, color: C.gray50, fontWeight: 500 }}>{j.posted}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Switch on={j.chat?.enabled} onToggle={async () => { await patch(`/jobs/${j.id}`, { chat: { enabled: !j.chat?.enabled } }); onChanged(); }} />
                <button onClick={() => setChatJob(j)} className="hoverable" title="Налаштування чату" style={{ background: j.chat?.enabled ? C.yellowLight : C.gray04, border: "none", borderRadius: 8, padding: "6px 8px", display: "flex", alignItems: "center", gap: 4 }}>
                  <Icon size={13} color={j.chat?.enabled ? m.color : C.gray50} />
                  <L.Settings size={12} color={C.gray70} />
                </button>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button onClick={() => onNavigate("pipeline", j.id)} className="hoverable" title="Кандидати" style={{ background: C.gray04, border: "none", borderRadius: 8, padding: 8 }}><L.Users size={15} color={C.gray70} /></button>
              </div>
            </div>
          );
        })}
      </Card>
      )}

      {chatJob && <ChatSettingsModal job={chatJob} onClose={() => { setChatJob(null); onChanged(); }} />}
    </>
  );
}

/* ── модалка чату ── */
function ChatSettingsModal({ job, onClose }) {
  const [cfg, setCfg] = useState(job.chat || { enabled: false, type: "telegram", handle: "", label: "" });
  const update = async (p) => {
    const next = { ...cfg, ...p };
    setCfg(next);
    try { await patch(`/jobs/${job.id}`, { chat: next }); } catch { /* noop */ }
  };
  const m = MESSENGER[cfg.type] || MESSENGER.telegram;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 60, animation: "fadeIn 0.2s ease-out" }} />
      <div className="slide-in" style={{
        position: "fixed", top: 0, right: 0, bottom: 0, width: "min(440px, 100vw)", background: C.white,
        zIndex: 61, boxShadow: SHADOW.xl, overflowY: "auto", padding: "24px 20px",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <span style={{ fontSize: 11, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Чат вакансії</span>
            <div style={{ fontSize: 19, fontWeight: 900, color: C.black, letterSpacing: -0.5, marginTop: 4 }}>{job.title}</div>
          </div>
          <button onClick={onClose} className="btn-ghost hoverable" style={{ background: C.gray04, border: "none", borderRadius: 10, padding: 8 }}><L.X size={18} color={C.gray70} /></button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, background: C.gray04, borderRadius: 12, marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.black }}>Показувати кнопку чату</div>
            <div style={{ fontSize: 11, color: C.gray50, marginTop: 2 }}>Кандидати побачать її в картці вакансії</div>
          </div>
          <Switch on={cfg.enabled} onToggle={() => update({ enabled: !cfg.enabled })} />
        </div>

        <Field label="Месенджер">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
            {Object.entries(MESSENGER).map(([k, mm]) => {
              const Ic = L[mm.icon] || L.MessageCircle;
              const on = cfg.type === k;
              return (
                <button key={k} onClick={() => update({ type: k })} className="hoverable" style={{
                  background: on ? C.yellow : C.white, border: `2px solid ${on ? C.black : C.gray08}`,
                  borderRadius: 10, padding: "10px 4px", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                }}>
                  <Ic size={18} color={mm.color} />
                  <span style={{ fontSize: 11, fontWeight: 800, color: C.black }}>{mm.name}</span>
                </button>
              );
            })}
          </div>
        </Field>

        <Field label={cfg.type === "telegram" ? "Telegram username (без @)" : "Номер телефону (з кодом країни)"}>
          <input value={cfg.handle} onChange={e => update({ handle: e.target.value })}
            placeholder={cfg.type === "telegram" ? "ajax_hr" : "380501234567"} style={inputStyle} />
        </Field>

        <Field label="Текст кнопки" hint="Що бачитиме кандидат на кнопці">
          <input value={cfg.label} onChange={e => update({ label: e.target.value })}
            placeholder={`Чат у ${m.name}`} style={inputStyle} />
        </Field>

        <div style={{ fontSize: 11, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 24, marginBottom: 10 }}>Прев'ю</div>
        {cfg.enabled && cfg.handle ? <JobChatButton chat={cfg} /> : (
          <div style={{ fontSize: 12, color: C.gray50, textAlign: "center", padding: 16, background: C.gray04, borderRadius: 10 }}>
            {!cfg.enabled ? "Кнопка вимкнена — кандидати її не побачать" : "Вкажіть handle, щоб побачити прев'ю"}
          </div>
        )}
      </div>
    </>
  );
}

/* ── нова вакансія ── */
function EmpPostJob({ onNavigate, onPublished }) {
  const isMobile = useMobile();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: "", location: "Київ", format: "Віддалено",
    salaryMin: "", salaryMax: "", experience: "3-5 років",
    description: "", english: "Upper-Intermediate", plan: "Pro",
  });
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const generate = async () => {
    setGenerating(true);
    try {
      const { description } = await post("/ai/job-description", { title: form.title });
      set("description", description);
    } catch { /* noop */ } finally { setGenerating(false); }
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };

  const publish = async () => {
    setPublishing(true);
    try {
      await post("/jobs", { ...form, tags });
      onPublished();
      onNavigate("jobs");
    } catch (ex) { alert(ex.message); } finally { setPublishing(false); }
  };

  return (
    <>
      <EmpHeader
        title="Нова вакансія"
        subtitle="Публікація за 2 хвилини з AI-асистентом"
        actions={[<Btn key={1} variant="outline" size="md" onClick={() => onNavigate("dashboard")}>Скасувати</Btn>]}
      />

      <div style={{ display: "flex", gap: 6, marginBottom: isMobile ? 22 : 32 }}>
        {["Основне", "Опис", "Вимоги", "Публікація"].map((lbl, i) => (
          <div key={i} style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 6 : 10, marginBottom: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: i <= step ? C.black : C.gray04, color: i <= step ? C.yellow : C.gray50, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, flexShrink: 0 }}>{i + 1}</div>
              {(!isMobile || i === step) && <span style={{ fontSize: isMobile ? 12 : 13, fontWeight: i === step ? 900 : 600, color: i <= step ? C.black : C.gray50, whiteSpace: "nowrap" }}>{lbl}</span>}
            </div>
            <div style={{ height: 4, borderRadius: 2, background: i <= step ? C.black : C.gray08, transition: "background 0.3s" }} />
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.5fr 1fr", gap: isMobile ? 16 : 24 }}>
        <Card padding={28}>
          {step === 0 && (
            <div className="fade-in">
              <div style={{ fontSize: 19, fontWeight: 900, color: C.black, marginBottom: 6, letterSpacing: -0.5 }}>Розкажіть про вакансію</div>
              <div style={{ fontSize: 13, color: C.gray50, marginBottom: 22 }}>Ці поля обов'язкові — AI використає їх для генерації опису</div>

              <Field label="Назва позиції" required>
                <input value={form.title} onChange={e => set("title", e.target.value)} placeholder="Напр. Senior Frontend Developer" style={inputStyle} />
              </Field>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Локація">
                  <select value={form.location} onChange={e => set("location", e.target.value)} style={inputStyle}>
                    {["Київ", "Львів", "Одеса", "Харків", "Дніпро", "Дистанційно"].map(o => <option key={o}>{o}</option>)}
                  </select>
                </Field>
                <Field label="Формат">
                  <select value={form.format} onChange={e => set("format", e.target.value)} style={inputStyle}>
                    {["Віддалено", "Гібрид", "Офіс"].map(o => <option key={o}>{o}</option>)}
                  </select>
                </Field>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Зарплата від (тис. ₴)"><input type="number" value={form.salaryMin} onChange={e => set("salaryMin", e.target.value)} placeholder="60" style={inputStyle} /></Field>
                <Field label="до (тис. ₴)"><input type="number" value={form.salaryMax} onChange={e => set("salaryMax", e.target.value)} placeholder="90" style={inputStyle} /></Field>
              </div>

              <Field label="Досвід">
                <select value={form.experience} onChange={e => set("experience", e.target.value)} style={inputStyle}>
                  {["Без досвіду", "1-3 роки", "3-5 років", "5+ років"].map(o => <option key={o}>{o}</option>)}
                </select>
              </Field>

              <div style={{ padding: 14, background: C.yellowLight, borderRadius: 10, marginTop: 14, display: "flex", gap: 10, border: `1px solid ${C.yellow}44` }}>
                <L.Shield size={18} color={C.black} style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 12, color: C.black, lineHeight: 1.5 }}>
                  <strong>Індекс прозорості</strong> на Jobsite: вакансії без зарплатної вилки отримують в 3 рази менше відгуків. Ми рекомендуємо вказувати діапазон.
                </div>
              </div>

              <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
                <Btn size="lg" rightIcon={L.ArrowRight} onClick={() => setStep(1)} disabled={!form.title}>Далі</Btn>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="fade-in">
              <div style={{ fontSize: 19, fontWeight: 900, color: C.black, marginBottom: 6, letterSpacing: -0.5 }}>Опис вакансії</div>
              <div style={{ fontSize: 13, color: C.gray50, marginBottom: 16 }}>AI може згенерувати професійний опис — ви зможете відредагувати</div>

              <button onClick={generate} disabled={generating} className="hoverable" style={{
                width: "100%", background: C.black, color: C.yellow, border: "none",
                borderRadius: 12, padding: "14px 16px", fontSize: 14, fontWeight: 800,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                marginBottom: 16, cursor: generating ? "wait" : "pointer",
              }}>
                {generating ? <><L.Loader2 size={18} className="pulse" /> AI генерує...</> : <><L.Sparkles size={18} /> Згенерувати AI</>}
              </button>

              <textarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Опишіть роль, обов'язки, вимоги, умови..." style={{ ...inputStyle, height: 360, resize: "vertical", lineHeight: 1.5 }} />

              <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
                <Btn variant="outline" size="lg" leftIcon={L.ArrowLeft} onClick={() => setStep(0)}>Назад</Btn>
                <Btn size="lg" rightIcon={L.ArrowRight} onClick={() => setStep(2)} disabled={!form.description}>Далі</Btn>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-in">
              <div style={{ fontSize: 19, fontWeight: 900, color: C.black, marginBottom: 6, letterSpacing: -0.5 }}>Навички та вимоги</div>
              <div style={{ fontSize: 13, color: C.gray50, marginBottom: 22 }}>Саме ці теги використовує AI для скорингу кандидатів</div>

              <Field label="Ключові навички">
                <div style={{ ...inputStyle, padding: 10, minHeight: 60, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "flex-start" }}>
                  {tags.map(s => (
                    <span key={s} style={{ background: C.yellow, color: C.black, padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: 5 }}>
                      {s} <L.X size={11} style={{ cursor: "pointer" }} onClick={() => setTags(tags.filter(t => t !== s))} />
                    </span>
                  ))}
                  <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }}
                    onBlur={addTag}
                    placeholder="Додати і Enter..." style={{ border: "none", outline: "none", fontSize: 13, padding: 4, flex: 1, minWidth: 100 }} />
                </div>
              </Field>

              <Field label="Англійська мова">
                <select value={form.english} onChange={e => set("english", e.target.value)} style={inputStyle}>
                  {["Не потрібна", "Intermediate", "Upper-Intermediate", "Advanced"].map(o => <option key={o}>{o}</option>)}
                </select>
              </Field>

              <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
                <Btn variant="outline" size="lg" leftIcon={L.ArrowLeft} onClick={() => setStep(1)}>Назад</Btn>
                <Btn size="lg" rightIcon={L.ArrowRight} onClick={() => setStep(3)}>Далі</Btn>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="fade-in">
              <div style={{ fontSize: 19, fontWeight: 900, color: C.black, marginBottom: 6, letterSpacing: -0.5 }}>Готово до публікації</div>
              <div style={{ fontSize: 13, color: C.gray50, marginBottom: 22 }}>Перевірте дані та виберіть тариф</div>

              {[
                { title: "Стандарт", price: "Безкоштовно", desc: "30 днів · базове ранжування · до 100 відгуків", id: "Standard" },
                { title: "Pro", price: "3 900 ₴", desc: "60 днів · AI-скоринг · unlimited відгуки · featured", id: "Pro" },
                { title: "Enterprise", price: "За запитом", desc: "ATS-інтеграція · брендинг · виділений менеджер", id: "Enterprise" },
              ].map((p) => (
                <label key={p.id} style={{
                  display: "flex", gap: 14, padding: 16, border: `2px solid ${form.plan === p.id ? C.black : C.gray08}`,
                  borderRadius: 12, marginBottom: 10, cursor: "pointer",
                  background: form.plan === p.id ? C.yellowLight : C.white,
                }}>
                  <input type="radio" name="plan" checked={form.plan === p.id} onChange={() => set("plan", p.id)} style={{ accentColor: C.black, marginTop: 4 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                      <span style={{ fontSize: 15, fontWeight: 900, color: C.black, letterSpacing: -0.3 }}>{p.title}</span>
                      <span style={{ fontSize: 15, fontWeight: 900, color: C.black }}>{p.price}</span>
                    </div>
                    <div style={{ fontSize: 12, color: C.gray50 }}>{p.desc}</div>
                  </div>
                </label>
              ))}

              <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
                <Btn variant="outline" size="lg" leftIcon={L.ArrowLeft} onClick={() => setStep(2)}>Назад</Btn>
                <Btn size="lg" rightIcon={L.Send} onClick={publish} disabled={publishing}>
                  {publishing ? "Публікуємо..." : "Опублікувати"}
                </Btn>
              </div>
            </div>
          )}
        </Card>

        <div style={{ position: isMobile ? "static" : "sticky", top: 20, alignSelf: "start" }}>
          <Card yellow style={{ marginBottom: 16 }} padding={20}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <L.Sparkles size={18} color={C.black} />
              <span style={{ fontSize: 14, fontWeight: 900, color: C.black, letterSpacing: -0.3 }}>AI-підказки</span>
            </div>
            <div style={{ fontSize: 12, color: C.gray90, lineHeight: 1.6 }}>
              Додайте конкретні теги навичок — це підвищить якість матчингу на 40%. Середня конверсія у відгук для цієї категорії — <strong>4.2%</strong>.
            </div>
          </Card>

          <Card padding={20}>
            <div style={{ fontSize: 14, fontWeight: 900, color: C.black, marginBottom: 14, letterSpacing: -0.3 }}>Прогноз</div>
            {[
              { icon: L.Eye, label: "Очікувані перегляди", val: "~1 200" },
              { icon: L.UserPlus, label: "Очікувані відгуки", val: "~48" },
              { icon: L.Target, label: "Релевантних кандидатів", val: "~24" },
              { icon: L.Clock, label: "Час до найму", val: "12-18 днів" },
            ].map((m, i) => {
              const Icon = m.icon;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 0", borderBottom: i < 3 ? `1px solid ${C.gray08}` : "none" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: C.gray04, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={15} color={C.gray70} />
                  </div>
                  <div style={{ flex: 1, fontSize: 12, color: C.gray70, fontWeight: 500 }}>{m.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: C.black }}>{m.val}</div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </>
  );
}

/* ── воронка (kanban) ── */
function EmpPipeline({ stats, initialJobId, onChanged }) {
  const isMobile = useMobile();
  const stages = [
    { id: "new", label: "Нові", color: C.info },
    { id: "screening", label: "Скринінг", color: C.purple },
    { id: "interview", label: "Інтерв'ю", color: C.black },
    { id: "offer", label: "Офер", color: C.success },
    { id: "hired", label: "Найнято", color: C.gray70 },
  ];

  const activeJobs = (stats?.jobs || []).filter(j => j.status === "active");
  const [selectedJob, setSelectedJob] = useState(initialJobId || activeJobs[0]?.id);
  const [cands, setCands] = useState([]);
  const [selectedCand, setSelectedCand] = useState(null);

  const load = () => {
    if (!selectedJob) return;
    get(`/applications?jobId=${selectedJob}`).then(setCands).catch(() => {});
  };
  useEffect(load, [selectedJob]);

  const advance = async (c) => {
    await patch(`/applications/${c.id}`, { status: "next" });
    setSelectedCand(null);
    load(); onChanged();
  };

  return (
    <>
      <EmpHeader
        title="Воронка кандидатів"
        subtitle={`${cands.length} кандидатів · AI-ранжування за fit-score`}
        actions={[
          <select key={1} value={selectedJob || ""} onChange={e => setSelectedJob(Number(e.target.value))} style={{ ...inputStyle, width: isMobile ? "100%" : "auto", fontWeight: 700, minWidth: isMobile ? 0 : 260 }}>
            {activeJobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>,
        ]}
      />

      <div style={isMobile
        ? { display: "flex", gap: 12, overflowX: "auto", WebkitOverflowScrolling: "touch", margin: "0 -16px", padding: "0 16px 16px" }
        : { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
        {stages.map(s => {
          const items = cands.filter(c => c.status === s.id);
          return (
            <div key={s.id} style={{ background: C.gray02, borderRadius: 14, padding: 12, minHeight: isMobile ? 360 : 500, ...(isMobile ? { minWidth: 260, flexShrink: 0 } : {}) }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 6px 12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 5, background: s.color }} />
                  <span style={{ fontSize: 13, fontWeight: 900, color: C.black, letterSpacing: -0.2 }}>{s.label}</span>
                </div>
                <span style={{ fontSize: 12, color: C.gray50, fontWeight: 700, background: C.white, padding: "2px 8px", borderRadius: 999 }}>{items.length}</span>
              </div>

              {items.map(c => (
                <div key={c.id} onClick={() => setSelectedCand(c)} className="hoverable card-hover" style={{
                  background: C.white, borderRadius: 12, padding: 14, marginBottom: 8,
                  border: `1px solid ${C.gray08}`, cursor: "pointer",
                }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, color: C.black, flexShrink: 0 }}>{c.avatar}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: C.black, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: -0.2 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: C.gray50, fontWeight: 500 }}>{c.experience}</div>
                    </div>
                    <div style={{
                      padding: "3px 8px", borderRadius: 6,
                      background: c.fitScore >= 90 ? C.yellow : c.fitScore >= 80 ? C.yellowLight : C.gray04,
                      fontSize: 11, fontWeight: 900, color: C.black, letterSpacing: -0.2,
                    }}>{c.fitScore}</div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>
                    {(c.skills || []).slice(0, 3).map(sk => <span key={sk} style={{ background: C.gray04, color: C.gray70, padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700 }}>{sk}</span>)}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: C.gray50 }}>
                    <span>{c.lastCompany}</span>
                    <span>{c.applied}</span>
                  </div>
                </div>
              ))}

              {items.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px 12px", color: C.gray30, fontSize: 12, fontWeight: 500 }}>Порожньо</div>
              )}
            </div>
          );
        })}
      </div>

      {selectedCand && <CandidateDrawer c={selectedCand} onClose={() => setSelectedCand(null)} onAdvance={() => advance(selectedCand)} />}
    </>
  );
}

function CandidateDrawer({ c, onClose, onAdvance }) {
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 50, animation: "fadeIn 0.2s ease-out" }} />
      <div className="slide-in" style={{
        position: "fixed", top: 0, right: 0, bottom: 0, width: "min(480px, 100vw)", background: C.white, zIndex: 51,
        boxShadow: SHADOW.xl, overflowY: "auto", padding: "24px 20px",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <span style={{ fontSize: 12, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Профіль кандидата</span>
          <button onClick={onClose} className="btn-ghost hoverable" style={{ background: C.gray04, border: "none", borderRadius: 10, padding: 8 }}><L.X size={18} color={C.gray70} /></button>
        </div>

        <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 900, color: C.black, letterSpacing: -0.8 }}>{c.avatar}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 21, fontWeight: 900, color: C.black, letterSpacing: -0.6 }}>{c.name}</div>
            <div style={{ fontSize: 13, color: C.gray50, marginTop: 2, fontWeight: 500 }}>{c.experience} · {c.location} · {c.lastCompany}</div>
          </div>
        </div>

        <Card yellow style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: C.gray90, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}>AI Fit Score</div>
              <div style={{ fontSize: 38, fontWeight: 900, color: C.black, letterSpacing: -1.5, lineHeight: 1 }}>{c.fitScore}<span style={{ fontSize: 22, color: C.gray70 }}>/100</span></div>
            </div>
            <L.Sparkles size={28} color={C.black} />
          </div>
          {(c.matchReasons || []).length > 0 && (
            <>
              <div style={{ fontSize: 12, color: C.gray90, fontWeight: 700, marginBottom: 6 }}>Чому саме цей кандидат:</div>
              <ul style={{ listStyle: "none", padding: 0 }}>
                {c.matchReasons.map((r, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, fontSize: 12, color: C.gray90, marginBottom: 5, lineHeight: 1.5 }}>
                    <L.CheckCircle2 size={14} color={C.success} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
          <Card padding={14} style={{ marginBottom: 0 }}>
            <div style={{ fontSize: 11, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>Очікування</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: C.black, letterSpacing: -0.4 }}>{c.salary}</div>
          </Card>
          <Card padding={14} style={{ marginBottom: 0 }}>
            <div style={{ fontSize: 11, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>Відгук</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.black }}>{c.applied}</div>
          </Card>
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: C.black, marginBottom: 10, letterSpacing: -0.2 }}>Навички</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {(c.skills || []).map(s => <span key={s} style={{ background: C.gray04, color: C.gray90, padding: "5px 12px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>{s}</span>)}
          </div>
        </div>

        <Card padding={16} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: C.black, marginBottom: 10, letterSpacing: -0.2 }}>Історія</div>
          {(c.events || []).slice().reverse().map((e, i) => (
            <div key={i} style={{ display: "flex", gap: 10, fontSize: 12, marginBottom: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: 3, background: C.black, marginTop: 5, flexShrink: 0 }} />
              <div><span style={{ color: C.gray50, marginRight: 6 }}>{new Date(e.time).toLocaleString("uk-UA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span><span style={{ color: C.gray90 }}>{e.text}</span></div>
            </div>
          ))}
        </Card>

        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="outline" full leftIcon={L.Download}>CV</Btn>
          <Btn full leftIcon={L.Calendar}>Інтерв'ю</Btn>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <Btn variant="outline" full leftIcon={L.MessageCircle}>Написати</Btn>
          {c.status !== "hired" && <Btn variant="black" full leftIcon={L.ArrowRight} onClick={onAdvance}>Далі по воронці</Btn>}
        </div>
      </div>
    </>
  );
}

/* ── аналітика ── */
function EmpAnalytics({ stats }) {
  const isMobile = useMobile();
  const weekly = [
    { day: "Пн", views: 430, apps: 18 }, { day: "Вт", views: 512, apps: 24 },
    { day: "Ср", views: 398, apps: 15 }, { day: "Чт", views: 687, apps: 31 },
    { day: "Пт", views: 589, apps: 28 }, { day: "Сб", views: 214, apps: 9 },
    { day: "Нд", views: 189, apps: 7 },
  ];
  const maxViews = Math.max(...weekly.map(w => w.views));
  const maxApps = Math.max(...weekly.map(w => w.apps));

  const sources = [
    { name: "Органічний пошук", share: 38, count: 1096 },
    { name: "AI-матчинг", share: 27, count: 780 },
    { name: "Telegram-бот", share: 18, count: 520 },
    { name: "Реферальний трафік", share: 11, count: 318 },
    { name: "Інше", share: 6, count: 173 },
  ];

  const conv = stats?.funnel?.[1]?.pct ?? 0;

  return (
    <>
      <EmpHeader
        title="Аналітика"
        subtitle="Показники найму та порівняння з ринком"
      />

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: isMobile ? 10 : 16, marginBottom: 24 }}>
        <Stat label="Перегляди вакансій" value={(stats?.views || 0).toLocaleString()} delta="+18%" icon={L.Eye} accent={C.infoLight} />
        <Stat label="Конверсія у відгук" value={conv + "%"} delta="+0.8pp" icon={L.Percent} accent={C.successLight} />
        <Stat label="Час до найму" value="14 днів" delta="-3 дні vs ринок" icon={L.Clock} accent={C.purpleLight} />
        <Stat label="Cost per hire" value="$420" delta="-$180 vs ринок" icon={L.DollarSign} accent={C.yellowLight} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.6fr 1fr", gap: 20, marginBottom: 20 }}>
        <Card padding={24} style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4 }}>Активність за тиждень</div>
              <div style={{ fontSize: 12, color: C.gray50, marginTop: 2 }}>Перегляди vs відгуки</div>
            </div>
            <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.gray70, fontWeight: 600 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: C.black }} />Перегляди</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: C.yellow }} />Відгуки</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 220, paddingBottom: 24, borderBottom: `1px solid ${C.gray08}` }}>
            {weekly.map((w, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ display: "flex", gap: 3, width: "100%", alignItems: "flex-end", height: 180 }}>
                  <div style={{ flex: 1, height: `${(w.views / maxViews) * 100}%`, background: C.black, borderRadius: "4px 4px 0 0", minHeight: 4 }} title={`${w.views} переглядів`} />
                  <div style={{ flex: 1, height: `${(w.apps / maxApps) * 100}%`, background: C.yellow, borderRadius: "4px 4px 0 0", minHeight: 4 }} title={`${w.apps} відгуків`} />
                </div>
                <div style={{ fontSize: 12, color: C.gray50, fontWeight: 700 }}>{w.day}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={24} style={{ marginBottom: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4 }}>Джерела трафіку</div>
          <div style={{ fontSize: 12, color: C.gray50, marginBottom: 20, marginTop: 2 }}>Звідки приходять відгуки</div>
          {sources.map((s, i) => (
            <div key={i} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: C.black }}>{s.name}</span>
                <span style={{ fontSize: 12, color: C.gray50, fontWeight: 600 }}>{s.count} · {s.share}%</span>
              </div>
              <div style={{ height: 6, background: C.gray04, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${s.share}%`, height: "100%", background: i === 0 ? C.black : i === 1 ? C.yellow : C.gray70, transition: "width 0.6s" }} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      <Card padding={24}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4 }}>Benchmark проти ринку</div>
            <div style={{ fontSize: 12, color: C.gray50, marginTop: 2 }}>Ваші показники vs середнє по IT-компаніях</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: isMobile ? 10 : 16 }}>
          {[
            { label: "Час відповіді HR", you: "3.2 год", market: "12 год", better: true, delta: "4× швидше" },
            { label: "Response rate", you: "78%", market: "62%", better: true, delta: "+16 pp" },
            { label: "Conversion to interview", you: "28%", market: "34%", better: false, delta: "-6 pp" },
            { label: "Offer acceptance rate", you: "71%", market: "65%", better: true, delta: "+6 pp" },
            { label: "Рейтинг компанії", you: "4.3", market: "3.9", better: true, delta: "+0.4" },
            { label: "Retention 1Y", you: "82%", market: "76%", better: true, delta: "+6 pp" },
          ].map((m, i) => (
            <div key={i} style={{ padding: 16, border: `1px solid ${C.gray08}`, borderRadius: 12 }}>
              <div style={{ fontSize: 11, color: C.gray50, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>{m.label}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: C.black, letterSpacing: -0.6 }}>{m.you}</span>
                <span style={{ fontSize: 12, color: C.gray50, fontWeight: 500 }}>vs {m.market}</span>
              </div>
              <Pill bg={m.better ? C.successLight : C.dangerLight} color={m.better ? C.success : C.danger} bold>
                {m.better ? <L.TrendingUp size={11} /> : <L.TrendingDown size={11} />}
                {m.delta}
              </Pill>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

/* ── brand studio ── */
function EmpBrand({ user, stats }) {
  const isMobile = useMobile();
  const [companies, setCompanies] = useState([]);
  useEffect(() => { get("/companies").then(setCompanies).catch(() => {}); }, []);
  const top5 = companies.slice(0, 5);
  const myScore = companies.find(c => c.name === user.company)?.score ?? 75;
  const slug = (user.company || "").toLowerCase().replace(/\s+/g, "-");

  return (
    <>
      <EmpHeader
        title="Employer Brand Studio"
        subtitle="Brand Perception Score · Application Rate · Competitor Benchmark"
        actions={[
          <Btn key={1} variant="outline" size="md" leftIcon={L.Edit3}>Редагувати сторінку</Btn>,
        ]}
      />

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1.5fr", gap: 20, marginBottom: 24 }}>
        <Card padding={28} style={{ background: C.black, color: C.white, border: "none", marginBottom: 0 }}>
          <div style={{ fontSize: 12, color: C.yellow, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Brand Perception Score</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 68, fontWeight: 900, color: C.yellow, letterSpacing: -3, lineHeight: 1 }}>{myScore}</span>
            <span style={{ fontSize: 20, color: C.gray30, fontWeight: 600 }}>/100</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: C.yellow, fontWeight: 700, marginBottom: 20 }}>
            <L.TrendingUp size={15} /> +3 за останній квартал
          </div>
          <div style={{ paddingTop: 18, borderTop: `1px solid ${C.gray90}` }}>
            <div style={{ fontSize: 12, color: C.gray30, marginBottom: 10 }}>
              {top5[0]?.name === user.company ? "Ви #1 серед компаній на Jobsite" : "Рейтинг оновлюється щотижня"}
            </div>
            {[
              { label: "Культура", val: Math.min(99, myScore + 2) },
              { label: "Компенсація", val: Math.max(50, myScore - 2) },
              { label: "Кар'єра", val: myScore },
              { label: "Баланс", val: Math.max(50, myScore - 5) },
            ].map((m, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: 12, color: C.white, fontWeight: 600 }}>{m.label}</span>
                  <span style={{ fontSize: 12, color: C.yellow, fontWeight: 800 }}>{m.val}</span>
                </div>
                <div style={{ height: 4, background: C.gray90, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ width: `${m.val}%`, height: "100%", background: C.yellow }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={24} style={{ marginBottom: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4, marginBottom: 4 }}>Ваша сторінка</div>
          <div style={{ fontSize: 12, color: C.gray50, marginBottom: 18 }}>jobsite.ua/c/{slug}</div>

          <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${C.gray08}`, marginBottom: 18 }}>
            <div style={{ height: 100, background: `linear-gradient(135deg, ${C.yellow}, ${C.yellowBright})`, position: "relative" }}>
              <div style={{ position: "absolute", bottom: -28, left: 20 }}>
                <CompanyLogo url={user.companyLogo} fb={user.fb || "?"} size={60} radius={14} />
              </div>
            </div>
            <div style={{ padding: "36px 20px 20px" }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: C.black, letterSpacing: -0.5 }}>{user.company}</div>
              <div style={{ fontSize: 12, color: C.gray50, marginBottom: 14 }}>Україна</div>
              <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.gray70, fontWeight: 600 }}>
                <span><strong style={{ color: C.black, fontSize: 14 }}>{stats?.totalCandidates ?? 0}</strong> відгуків</span>
                <span><strong style={{ color: C.black, fontSize: 14 }}>4.3</strong>/5 оцінка</span>
                <span><strong style={{ color: C.black, fontSize: 14 }}>{stats?.activeJobs ?? 0}</strong> вакансій</span>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Stat label="Перегляди сторінки" value="12.4K" delta="+24%" accent={C.infoLight} icon={L.Eye} />
            <Stat label="Підписники" value="3 812" delta="+182" accent={C.successLight} icon={L.Users} />
          </div>
        </Card>
      </div>

      <Card padding={24}>
        <div style={{ fontSize: 17, fontWeight: 900, color: C.black, letterSpacing: -0.4, marginBottom: 4 }}>Competitor Benchmark</div>
        <div style={{ fontSize: 12, color: C.gray50, marginBottom: 20 }}>ТОП-5 компаній України на Jobsite</div>

        {top5.map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: i < top5.length - 1 ? `1px solid ${C.gray08}` : "none" }}>
            <div style={{ fontSize: 13, color: C.gray50, fontWeight: 900, width: 18 }}>#{i + 1}</div>
            <CompanyLogo url={c.logoUrl} fb={c.fb} size={40} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.black, display: "flex", alignItems: "center", gap: 8 }}>
                {c.name}
                {c.name === user.company && <Pill bg={C.yellow} color={C.black} bold small>ВИ</Pill>}
              </div>
            </div>
            {!isMobile && (
              <div style={{ width: 240, height: 10, background: C.gray04, borderRadius: 5, overflow: "hidden" }}>
                <div style={{ width: `${c.score}%`, height: "100%", background: c.name === user.company ? C.yellow : C.black, transition: "width 0.6s" }} />
              </div>
            )}
            <div style={{ fontSize: 15, fontWeight: 900, color: C.black, width: 40, textAlign: "right", letterSpacing: -0.3 }}>{c.score}</div>
          </div>
        ))}
      </Card>
    </>
  );
}

/* ── root роботодавця ── */
export default function EmployerApp({ user, onLogout }) {
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);
  const [screen, setScreen] = useState("dashboard");
  const [pipelineJobId, setPipelineJobId] = useState(null);
  const [stats, setStats] = useState(null);
  const [candidates, setCandidates] = useState([]);

  const load = () => {
    get("/employer/stats").then(setStats).catch(() => {});
    get("/applications").then(setCandidates).catch(() => {});
  };
  useEffect(load, []);

  const nav = (s, jobId) => { setScreen(s); if (jobId) setPipelineJobId(jobId); window.scrollTo(0, 0); };
  const counts = { jobs: stats?.jobs?.length || 0, candidates: candidates.length };

  return (
    <MobileCtx.Provider value={isMobile}>
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", minHeight: "100vh", background: C.gray02 }}>
      {isMobile
        ? <MobileHeader user={user} onOpenMenu={() => setMenuOpen(true)} />
        : <EmpSidebar user={user} active={screen} counts={counts} onNavigate={nav} onLogout={onLogout} />}
      {isMobile && menuOpen && (
        <MobileMenu user={user} active={screen} counts={counts}
          onNavigate={nav} onLogout={onLogout} onClose={() => setMenuOpen(false)} />
      )}
      <main style={{ flex: 1, padding: isMobile ? "20px 16px 48px" : "32px 40px", maxWidth: isMobile ? "100vw" : "calc(100vw - 244px)", overflow: "auto" }}>
        <div className="fade-in" key={screen}>
          {screen === "dashboard" && <EmpDashboard user={user} stats={stats} candidates={candidates} onNavigate={nav} />}
          {screen === "jobs" && <EmpJobs stats={stats} onNavigate={nav} onChanged={load} />}
          {screen === "post" && <EmpPostJob onNavigate={nav} onPublished={load} />}
          {screen === "pipeline" && <EmpPipeline stats={stats} initialJobId={pipelineJobId} onChanged={load} />}
          {screen === "analytics" && <EmpAnalytics stats={stats} />}
          {screen === "brand" && <EmpBrand user={user} stats={stats} />}
          {screen === "messages" && (
            <>
              <EmpHeader title="Повідомлення" subtitle="Листування з кандидатами та HR-командою" />
              <Card padding={48} style={{ textAlign: "center" }}>
                <div style={{ width: 60, height: 60, borderRadius: 16, background: C.yellowLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <L.MessageSquare size={28} color={C.black} />
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: C.black, marginBottom: 6 }}>Повідомлення у розробці</div>
                <div style={{ fontSize: 13, color: C.gray50, maxWidth: 400, margin: "0 auto" }}>Вбудований месенджер, відеоінтерв'ю та сповіщення — у наступному релізі. Наразі використовуйте чат-кнопки месенджерів у вакансіях.</div>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
    </MobileCtx.Provider>
  );
}
