import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const { login, socialLogin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [provider, setProvider] = useState(null); // "Google" | "Apple" | null
  const [socialEmail, setSocialEmail] = useState("");
  const [socialName, setSocialName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = login(email.trim(), password);
    if (!res.ok) return setError(res.error);
    const u = res.user;
    navigate(u.role === "alumni" && u.status !== "verified" ? "/pending" : "/dashboard");
  };

  const handleSocialSubmit = (e) => {
    e.preventDefault();
    if (!socialEmail.trim()) return;
    const res = socialLogin(socialEmail, socialName);
    if (!res.ok) {
      setError(res.error);
      setProvider(null);
      return;
    }
    toast(`Signed in with ${provider}`);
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
          <button className="btn btn-primary btn-block">Login</button>
        </form>
        <p className="auth-foot">New here? <Link to="/register">Create an account</Link></p>

        <div className="auth-divider"><span>Or continue with</span></div>
        <div className="social-row">
          <button type="button" className="social-btn" aria-label="Continue with Google" onClick={() => { setProvider("Google"); setSocialEmail(""); setSocialName(""); }}>
            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"/></svg>
          </button>
          <button type="button" className="social-btn" aria-label="Continue with Apple" onClick={() => { setProvider("Apple"); setSocialEmail(""); setSocialName(""); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#111"><path d="M16.4 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.5-.4 6.3 1 8.3.7 1 1.5 2.1 2.6 2.1 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3-.1 0-2.2-.8-2.2-3.4zM14.3 6.3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z"/></svg>
          </button>
        </div>
      </div>

      {provider && (
        <Modal title={`Continue with ${provider}`} onClose={() => setProvider(null)}>
          <form onSubmit={handleSocialSubmit}>
            <div className="field">
              <label>{provider} Email</label>
              <input type="email" required autoFocus value={socialEmail} onChange={(e) => setSocialEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="field">
              <label>Full Name (for new accounts)</label>
              <input value={socialName} onChange={(e) => setSocialName(e.target.value)} placeholder="Your name" />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setProvider(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Continue</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}