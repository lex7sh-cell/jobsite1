import { useEffect, useState } from "react";
import { C } from "./ui.jsx";
import { get, getToken, setToken } from "./api.js";
import { Landing, AuthScreen } from "./auth.jsx";
import CandidateApp from "./candidate.jsx";
import EmployerApp from "./employer.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [authRole, setAuthRole] = useState(null); // роль, обрана на лендінгу
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    if (!getToken()) return;
    get("/me")
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const logout = () => { setToken(null); setUser(null); setAuthRole(null); };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: C.black, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="pulse" style={{ fontSize: 40, fontWeight: 900, color: C.white, letterSpacing: -1.5 }}>
          Jobsite<span style={{ color: C.yellow }}>.</span>
        </div>
      </div>
    );
  }

  if (!user) {
    if (!authRole) return <Landing onSelect={setAuthRole} />;
    return <AuthScreen role={authRole} onBack={() => setAuthRole(null)} onAuthed={setUser} />;
  }

  return user.role === "seeker"
    ? <CandidateApp user={user} setUser={setUser} onLogout={logout} />
    : <EmployerApp user={user} onLogout={logout} />;
}
