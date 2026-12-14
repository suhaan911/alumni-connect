import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Save } from "lucide-react";
import Avatar from "../components/Avatar";
import PhotoUpload from "../components/PhotoUpload";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { DEPARTMENTS } from "../data/accounts";

export default function Account() {
  const { user, updateAccount, changePassword } = useAuth();
  const { toast } = useToast();
  const editable = user.role === "faculty" || user.role === "admin";

  const [form, setForm] = useState({
    name: user.name,
    photo: user.photo || "",
    department: user.department || "",
    designation: user.designation || "",
  });
  const [errors, setErrors] = useState({});
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState({});

  const saveProfile = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setErrors({ name: "Name is required" });
    setErrors({});
    const patch = { name: form.name.trim(), photo: form.photo };
    if (user.role === "faculty") {
      patch.department = form.department;
      patch.designation = form.designation.trim();
    }
    updateAccount(user.id, patch);
    toast("Profile updated");
  };

  const savePassword = (e) => {
    e.preventDefault();
    const err = {};
    if (!pw.current) err.current = "Enter your current password";
    if (pw.next.length < 6) err.next = "New password must be at least 6 characters";
    else if (pw.next === pw.current) err.next = "New password must be different from the current one";
    if (pw.confirm !== pw.next) err.confirm = "Passwords do not match";
    setPwErrors(err);
    if (Object.keys(err).length) return;

    const res = changePassword(user.id, pw.current, pw.next);
    if (!res.ok) return setPwErrors({ current: res.error });
    setPw({ current: "", next: "", confirm: "" });
    toast("Password changed");
  };

  return (
    <div>
      <h1 className="page-title">My Account</h1>
      <p className="page-sub">Manage your details and keep your account secure.</p>

      <div className="account-grid">
        <div className="card">
          <div className="profile-head">
            <Avatar name={user.name} size={64} />
            <div>
              <h3>{user.name}</h3>
              <p className="muted small">{user.email}</p>
              <span className="chip" style={{ textTransform: "capitalize" }}>{user.role}</span>
            </div>
          </div>

          {editable ? (
            <form onSubmit={saveProfile}>
              <PhotoUpload value={form.photo} name={form.name} onChange={(v) => setForm({ ...form, photo: v })} />
              <div className="field">
                <label>Full name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {errors.name && <small className="field-error">{errors.name}</small>}
              </div>
              <div className="field">
                <label>Email</label>
                <input value={user.email} disabled />
              </div>
              {user.role === "faculty" && (
                <>
                  <div className="field">
                    <label>Department</label>
                    <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                      <option value="">Select department</option>
                      {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Designation</label>
                    <input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })}
                      placeholder="e.g. Assistant Professor" />
                  </div>
                </>
              )}
              <button className="btn btn-primary"><Save size={17} /> Save changes</button>
            </form>
          ) : (
            <p className="muted">
              Your photo, bio and details are managed on your <Link to="/profile" style={{ color: "var(--primary)", fontWeight: 600 }}>Profile</Link> page.
              You can change your password here.
            </p>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}><KeyRound size={18} style={{ verticalAlign: "-3px" }} /> Change password</h3>
          <form onSubmit={savePassword}>
            <div className="field">
              <label>Current password</label>
              <input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
              {pwErrors.current && <small className="field-error">{pwErrors.current}</small>}
            </div>
            <div className="field">
              <label>New password</label>
              <input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              {pwErrors.next && <small className="field-error">{pwErrors.next}</small>}
            </div>
            <div className="field">
              <label>Confirm new password</label>
              <input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
              {pwErrors.confirm && <small className="field-error">{pwErrors.confirm}</small>}
            </div>
            <button className="btn btn-primary"><KeyRound size={17} /> Update password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
