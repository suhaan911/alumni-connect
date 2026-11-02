import { useState } from "react";
import { Save } from "lucide-react";
import TagInput from "../components/TagInput";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { BRANCHES, INDUSTRIES, YEARS } from "../data/constants";

export default function StudentProfileForm() {
  const { user } = useAuth();
  const { students, saveStudentProfile } = useData();
  const { toast } = useToast();
  const existing = students.find((s) => s.id === user.id);

  const [form, setForm] = useState(
    () => existing || {
      id: user.id, name: user.name, branch: "", year: "", skills: [], interests: [],
      targetRole: "", targetIndustry: "", bio: "",
    }
  );
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!form.branch) err.branch = "Select your branch";
    if (!form.year) err.year = "Select your year";
    if (form.skills.length === 0) err.skills = "Add at least one skill";
    setErrors(err);
    if (Object.keys(err).length) return toast("Please fix the highlighted fields", "error");
    saveStudentProfile({ ...form, id: user.id });
    toast("Profile saved");
  };

  return (
    <div>
      <h1 className="page-title">My Profile</h1>
      <p className="page-sub">This information powers your alumni recommendations.</p>
      <form className="card" onSubmit={submit}>
        <div className="form-grid">
          <div className="field">
            <label>Full name</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} />
            {errors.name && <small className="field-error">{errors.name}</small>}
          </div>
          <div className="field">
            <label>Branch</label>
            <select value={form.branch} onChange={(e) => set("branch", e.target.value)}>
              <option value="">Select branch</option>
              {BRANCHES.map((b) => <option key={b}>{b}</option>)}
            </select>
            {errors.branch && <small className="field-error">{errors.branch}</small>}
          </div>
          <div className="field">
            <label>Year</label>
            <select value={form.year} onChange={(e) => set("year", e.target.value)}>
              <option value="">Select year</option>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
            {errors.year && <small className="field-error">{errors.year}</small>}
          </div>
          <div className="field">
            <label>Target industry</label>
            <select value={form.targetIndustry} onChange={(e) => set("targetIndustry", e.target.value)}>
              <option value="">Select industry</option>
              {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Target role</label>
            <input value={form.targetRole} onChange={(e) => set("targetRole", e.target.value)} placeholder="e.g. Data Analyst" />
          </div>
        </div>

        <div className="field">
          <label>Skills</label>
          <TagInput value={form.skills} onChange={(v) => set("skills", v)} placeholder="Type a skill and press Enter" />
          {errors.skills && <small className="field-error">{errors.skills}</small>}
        </div>
        <div className="field">
          <label>Interests</label>
          <TagInput value={form.interests} onChange={(v) => set("interests", v)} placeholder="e.g. Data Science, Web Development" />
        </div>
        <div className="field">
          <label>About you</label>
          <textarea rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)} />
        </div>
        <button className="btn btn-primary"><Save size={17} /> Save Profile</button>
      </form>
    </div>
  );
}