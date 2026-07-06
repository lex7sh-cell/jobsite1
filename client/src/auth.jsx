import { useState } from "react";
import { C, L, SHADOW, Btn, inputStyle } from "./ui.jsx";
import { post, setToken } from "./api.js";

export function Landing({ onSelect }) {
  return (
    <div style={{
      minHeight: "100vh",
      background: `linear-gradient(135deg, ${C.black} 0%, ${C.gray90} 100%)`,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: 32, color: C.white,
    }}>
      <div style={{ marginBottom: 48, textAlign: "center" }} className="fade-in">
        <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: -2, marginBottom: 12 }}>
          Jobsite<span style={{ color: C.yellow }}>.</span>
        </div>
        <div style={{ fontSize: 17, color: C.gray30, maxWidth: 520, lineHeight: 1.5 }}>
          Job-платформа нового покоління. AI-матчинг, прозорі вакансії, мобільний досвід.
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 340px))", gap: 20, width: "100%", maxWidth: 720, justifyContent: "center" }}>
        {[
          { role: "seeker", title: "Я шукаю роботу", desc: "AI-пошук, резюме за 60с, прозорі зарплати, розіграші", icon: L.UserSearch, accent: C.yellow },
          { role: "employer", title: "Я шукаю людей", desc: "Публікація за 2 хв, AI-скоринг кандидатів, Kanban-воронка, аналітика", icon: L.Briefcase, accent: C.white },
        ].map(opt => {
          const Icon = opt.icon;
          return (
            <button key={opt.role} onClick={() => onSelect(opt.role)} className="hoverable" style={{
              background: opt.role === "seeker" ? C.yellow : C.white, color: C.black,
              border: "none", borderRadius: 20, padding: 32,
              textAlign: "left", cursor: "pointer", boxShadow: SHADOW.xl,
            }}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: C.black, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                <Icon size={28} color={opt.accent} />
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: -0.8, marginBottom: 8 }}>{opt.title}</div>
              <div style={{ fontSize: 14, color: C.gray70, lineHeight: 1.5, marginBottom: 20 }}>{opt.desc}</div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800 }}>
                Увійти <L.ArrowRight size={16} />
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 48, display: "flex", gap: 28, fontSize: 12, color: C.gray50 }}>
        <span>© 2026 Jobsite</span>
        <span>MVP · Зроблено в Україні</span>
      </div>
    </div>
  );
}

export function AuthScreen({ role, onBack, onAuthed }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "", name: "", company: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const isEmp = role === "employer";
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e?.preventDefault();
    setErr(""); setBusy(true);
    try {
      const data = mode === "login"
        ? await post("/auth/login", { email: form.email, password: form.password })
        : await post("/auth/register", { ...form, role });
      setToken(data.token);
      onAuthed(data.user);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const demoLogin = async () => {
    setErr(""); setBusy(true);
    try {
      const data = await post("/auth/login", {
        email: isEmp ? "employer@jobsite.ua" : "candidate@jobsite.ua",
        password: "demo1234",
      });
      setToken(data.token);
      onAuthed(data.user);
    } catch (ex) { setErr(ex.message); } finally { setBusy(false); }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: `linear-gradient(135deg, ${C.black} 0%, ${C.gray90} 100%)`,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div className="fade-in" style={{ width: "100%", maxWidth: 420, background: C.white, borderRadius: 24, padding: 32, boxShadow: SHADOW.xl }}>
        <button onClick={onBack} className="btn-ghost hoverable" style={{ background: C.gray04, border: "none", borderRadius: 10, padding: 8, marginBottom: 20, display: "flex" }}>
          <L.ArrowLeft size={18} color={C.black} />
        </button>

        <div style={{ fontSize: 26, fontWeight: 900, color: C.black, letterSpacing: -1 }}>
          {isEmp ? "Кабінет роботодавця" : "Кабінет кандидата"}
        </div>
        <div style={{ fontSize: 13, color: C.gray50, marginTop: 4, marginBottom: 22 }}>
          {mode === "login" ? "Увійдіть у свій акаунт" : "Створіть акаунт за 30 секунд"}
        </div>

        <div style={{ display: "flex", background: C.gray04, borderRadius: 10, padding: 4, marginBottom: 22 }}>
          {[["login", "Вхід"], ["register", "Реєстрація"]].map(([m, lbl]) => (
            <button key={m} onClick={() => { setMode(m); setErr(""); }} style={{
              flex: 1, border: "none", borderRadius: 8, padding: "9px 0",
              background: mode === m ? C.black : "transparent",
              color: mode === m ? C.yellow : C.gray70,
              fontSize: 13, fontWeight: 800,
            }}>{lbl}</button>
          ))}
        </div>

        <form onSubmit={submit}>
          {mode === "register" && (
            <>
              <input value={form.name} onChange={e => set("name", e.target.value)} placeholder="Ваше ім'я" style={{ ...inputStyle, marginBottom: 10 }} />
              {isEmp && <input value={form.company} onChange={e => set("company", e.target.value)} placeholder="Назва компанії" style={{ ...inputStyle, marginBottom: 10 }} />}
            </>
          )}
          <input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="Email" style={{ ...inputStyle, marginBottom: 10 }} />
          <input type="password" value={form.password} onChange={e => set("password", e.target.value)} placeholder={mode === "register" ? "Пароль (мін. 8 символів)" : "Пароль"} style={{ ...inputStyle, marginBottom: 14 }} />

          {err && (
            <div style={{ background: C.dangerLight, color: C.danger, borderRadius: 10, padding: "10px 14px", fontSize: 13, fontWeight: 700, marginBottom: 14 }}>
              {err}
            </div>
          )}

          <Btn full size="lg" type="submit" disabled={busy} leftIcon={mode === "login" ? L.Lock : L.UserPlus}>
            {busy ? "Зачекайте..." : mode === "login" ? "Увійти" : "Створити акаунт"}
          </Btn>
        </form>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
          <div style={{ flex: 1, height: 1, background: C.gray08 }} />
          <span style={{ fontSize: 11, color: C.gray50, fontWeight: 700 }}>АБО</span>
          <div style={{ flex: 1, height: 1, background: C.gray08 }} />
        </div>

        <Btn full variant="outline" onClick={demoLogin} disabled={busy} leftIcon={L.Sparkles}>
          Демо-вхід ({isEmp ? "Ajax Systems" : "кандидат"})
        </Btn>
      </div>
    </div>
  );
}
