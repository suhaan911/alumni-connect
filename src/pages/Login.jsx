import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const res = await login(email.trim(), password);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    const u = res.user;
    navigate(u.role === "alumni" && u.status !== "verified" ? "/pending" : "/dashboard");
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <div className="logo" style={{ marginBottom: 14 }}><GraduationCap size={26} /> AlumniConnect</div>
        <h2>Welcome back</h2>
        <p className="sub">Log in to continue</p>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" />
          </div>
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
        </form>
        <p className="auth-foot">New here? <Link to="/register">Create an account</Link></p>

      </div>

    </div>
  );
}