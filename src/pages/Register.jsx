import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { GRADUATION_MONTH_NAME, isDegreeComplete, suggestGradYear } from "../services/graduation";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get("role") === "alumni" ? "alumni" : "student");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    gradYear: String(suggestGradYear("4th Year")),
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    let gradYear;
    if (role === "student") {
      gradYear = Number(form.gradYear);
      if (!Number.isInteger(gradYear) || gradYear < 1990 || gradYear > 2035) {
        return setError("Enter a valid expected graduation year (1990–2035)");
      }
    }
    setBusy(true);
    const res = await register({ ...form, email: form.email.trim(), role, gradYear });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    if (role === "alumni") return navigate("/pending");
    navigate(isDegreeComplete(gradYear) ? "/profile/edit" : "/dashboard");
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <div className="logo" style={{ marginBottom: 14 }}><GraduationCap size={26} /> AlumniConnect</div>
        <h2>Create your account</h2>
        <p className="sub">Choose how you want to join</p>
        <div className="role-toggle">
          <button type="button" className={role === "student" ? "active" : ""} onClick={() => setRole("student")}>Student</button>
          <button type="button" className={role === "alumni" ? "active" : ""} onClick={() => setRole("alumni")}>Alumni</button>
        </div>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field"><label>Full name</label>
            <input name="name" required value={form.name} onChange={change} /></div>
          <div className="field"><label>Email</label>
            <input name="email" type="email" required value={form.email} onChange={change} /></div>
          <div className="field"><label>Password</label>
            <input name="password" type="password" required value={form.password} onChange={change} /></div>
          {role === "student" && (
            <div className="field">
              <label>Expected graduation year</label>
              <input name="gradYear" type="number" min="1990" max="2035" required value={form.gradYear} onChange={change} />
              <small className="muted">
                Your account automatically converts to Alumni after {GRADUATION_MONTH_NAME} of this year.
              </small>
            </div>
          )}
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "Creating account..." : "Register"}</button>
        </form>
        <p className="auth-foot">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
