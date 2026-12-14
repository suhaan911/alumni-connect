import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import PhotoUpload from "../components/PhotoUpload";
import TagInput from "../components/TagInput";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { BRANCHES, INDUSTRIES, AVAILABILITY } from "../data/constants";
import { GUEST_LABELS } from "../data/faculty";

export default function AlumniProfileForm() {
  const { user } = useAuth();
  const { alumni, saveAlumniProfile } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const existing = alumni.find((a) => a.id === user.id);

  const [form, setForm] = useState(
    () => existing || {
      id: user.id, name: user.name, photo: "", company: "", role: "", industry: "", gradYear: 2022,
      branch: "", experience: 1, skills: [], expertise: [], topics: [],
      availability: "available", guestAvailability: "available", hoursPerWeek: 2, bio: "",
      verified: user.status === "verified",
    }
  );
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!form.company.trim()) err.company = "Company is required";
    if (!form.role.trim()) err.role = "Role is required";
    if (!form.industry) err.industry = "Select an industry";
    if (form.skills.length === 0) err.skills = "Add at least one skill";
    setErrors(err);
    if (Object.keys(err).length) return toast("Please fix the highlighted fields", "error");
    saveAlumniProfile({
      ...form, id: user.id,
      guestAvailability: form.guestAvailability || form.availability,
      gradYear: Number(form.gradYear), experience: Number(form.experience), hoursPerWeek: Number(form.hoursPerWeek),
    });
    toast("Profile saved");
    navigate("/profile");
  };

  return (
    <div>
      <Link to="/profile" className="back-btn"><ArrowLeft size={18} /> Back to profile</Link>
      <h1 className="page-title">Edit Profile</h1>
      <p className="page-sub">Only you can change these details. Students find you with them, and faculty use them to invite guests.</p>
      <form className="card" onSubmit={submit}>
        <PhotoUpload value={form.photo} name={form.name} onChange={(v) => set("photo", v)} />

        <div className="form-grid">
          <div className="field">
            <label>Full name</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} />
            {errors.name && <small className="field-error">{errors.name}</small>}
          </div>
          <div className="field">
            <label>Current company</label>
            <input value={form.company} onChange={(e) => set("company", e.target.value)} />
            {errors.company && <small className="field-error">{errors.company}</small>}
          </div>
          <div className="field">
            <label>Current role</label>
            <input value={form.role} onChange={(e) => set("role", e.target.value)} />
            {errors.role && <small className="field-error">{errors.role}</small>}
          </div>
          <div className="field">
            <label>Industry</label>
            <select value={form.industry} onChange={(e) => set("industry", e.target.value)}>
              <option value="">Select industry</option>
              {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
            </select>
            {errors.industry && <small className="field-error">{errors.industry}</small>}
          </div>
          <div className="field">
            <label>Branch</label>
            <select value={form.branch} onChange={(e) => set("branch", e.target.value)}>
              <option value="">Select branch</option>
              {BRANCHES.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Graduation year</label>
            <input type="number" min="2000" max="2030" value={form.gradYear} onChange={(e) => set("gradYear", e.target.value)} />
          </div>
          <div className="field">
            <label>Years of experience</label>
            <input type="number" min="0" max="40" value={form.experience} onChange={(e) => set("experience", e.target.value)} />
          </div>
          <div className="field">
            <label>Mentoring availability</label>
            <select value={form.availability} onChange={(e) => set("availability", e.target.value)}>
              {Object.entries(AVAILABILITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Open to guest talks and events</label>
            <select value={form.guestAvailability || form.availability} onChange={(e) => set("guestAvailability", e.target.value)}>
              {Object.entries(GUEST_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Hours per week</label>
            <input type="number" min="0" max="20" value={form.hoursPerWeek} onChange={(e) => set("hoursPerWeek", e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Skills</label>
          <TagInput value={form.skills} onChange={(v) => set("skills", v)} />
          {errors.skills && <small className="field-error">{errors.skills}</small>}
        </div>
        <div className="field">
          <label>Expertise areas</label>
          <TagInput value={form.expertise} onChange={(v) => set("expertise", v)} placeholder="e.g. Data Science" />
        </div>
        <div className="field">
          <label>Mentoring topics</label>
          <TagInput value={form.topics} onChange={(v) => set("topics", v)} placeholder="e.g. Resume review" />
        </div>
        <div className="field">
          <label>Bio ({(form.bio || "").length}/300)</label>
          <textarea rows={3} maxLength={300} value={form.bio} onChange={(e) => set("bio", e.target.value)}
            placeholder="A short line about you and how you can help students" />
        </div>

        <div className="modal-actions" style={{ justifyContent: "flex-start" }}>
          <button className="btn btn-primary"><Save size={17} /> Save Profile</button>
          <Link to="/profile" className="btn btn-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
