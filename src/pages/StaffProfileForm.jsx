import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PhotoUpload from "../components/PhotoUpload";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { DEPARTMENTS } from "../data/accounts";

export default function StaffProfileForm() {
  const { user, updateAccount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user.name || "",
    designation: user.designation || "",
    department: user.department || "",
    bio: user.bio || "",
    linkedinUrl: user.linkedinUrl || "",
    photo: user.photo || "",
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return showToast("Name is required", "error");
    updateAccount(user.id, {
      name: form.name.trim(),
      designation: form.designation.trim(),
      department: form.department,
      bio: form.bio.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
      photo: form.photo,
    });
    showToast("Profile updated!");
    navigate("/profile");
  };

  return (
    <div className="stack">
      <div className="page-head">
        <button type="button" className="back-btn" onClick={() => navigate("/profile")}>
          <ArrowLeft size={16} /> Back to Profile
        </button>
        <h1>Edit Profile</h1>
      </div>

      <form className="card form-stack" onSubmit={save}>
        <PhotoUpload value={form.photo} name={form.name || user.name} onChange={(v) => set("photo", v)} />

        <div className="grid-2">
          <div className="field">
            <label>Full Name</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className="field">
            <label>Designation</label>
            <input
              placeholder="e.g. Professor, HOD, System Admin"
              value={form.designation}
              onChange={(e) => set("designation", e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label>Department</label>
          <select value={form.department} onChange={(e) => set("department", e.target.value)}>
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Bio</label>
          <textarea
            rows={3}
            placeholder="Tell students and alumni a bit about yourself..."
            value={form.bio}
            onChange={(e) => set("bio", e.target.value)}
          />
        </div>

        <div className="field">
          <label>LinkedIn URL</label>
          <input
            type="url"
            placeholder="https://linkedin.com/in/..."
            value={form.linkedinUrl}
            onChange={(e) => set("linkedinUrl", e.target.value)}
          />
        </div>

        <div className="row-end">
          <button type="button" className="btn btn-outline" onClick={() => navigate("/profile")}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save Profile</button>
        </div>
      </form>
    </div>
  );
}
