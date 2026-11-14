import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get("role") === "alumni" ? "alumni" : "student");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password.length < 4) return setError("Password must be at least 4 characters");
    const res = register({ ...form, email: form.email.trim(), role });
    if (!res.ok) return setError(res.error);
    navigate(role === "alumni" ? "/pending" : "/dashboard");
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
          <button className="btn btn-primary btn-block">Register</button>
        </form>
        <p className="auth-foot">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}