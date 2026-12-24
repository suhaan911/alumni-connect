import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save } from "lucide-react";
import TagInput from "../components/TagInput";
import AchievementsEditor from "../components/AchievementsEditor";
import PhotoUpload from "../components/PhotoUpload";
import { cleanLinkedInProfile } from "../data/profile";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { BRANCHES, INDUSTRIES, YEARS } from "../data/constants";
import { GRADUATION_MONTH_NAME, isDegreeComplete, suggestGradYear } from "../services/graduation";

export default function StudentProfileForm() {
  const { user, updateAccount } = useAuth();
  const { students, saveStudentProfile, graduateStudent } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const existing = students.find((s) => s.id === user.id);

  const [gradYearTouched, setGradYearTouched] = useState(Boolean(existing?.gradYear || user?.gradYear));
  const [form, setForm] = useState(
    () => existing || {
      id: user.id, name: user.name, branch: "", year: "", gradYear: user.gradYear || "", skills: [], interests: [],
      targetRole: "", targetIndustry: "", bio: "", photo: "", linkedinUrl: "", achievements: [],
    }
  );
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleYearChange = (year) => {
    setForm((f) => ({
      ...f,
      year,
      gradYear: !gradYearTouched && year ? suggestGradYear(year) : f.gradYear,
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!form.branch) err.branch = "Select your branch";
    if (!form.year) err.year = "Select your year";
    const gradYear = Number(form.gradYear);
    if (!Number.isInteger(gradYear) || gradYear < 1990 || gradYear > 2035) {
      err.gradYear = "Enter a valid graduation year (1990–2035)";
    }
    if (form.skills.length === 0) err.skills = "Add at least one skill";
    const linkedin = cleanLinkedInProfile(form.linkedinUrl);
    if (linkedin === null) err.linkedinUrl = "Enter a linkedin.com profile link";
    setErrors(err);
    if (Object.keys(err).length) return toast("Please fix the highlighted fields", "error");
    const saved = { ...form, id: user.id, gradYear, linkedinUrl: linkedin || "" };
    if (isDegreeComplete(gradYear)) {
      graduateStudent(user.id, gradYear, saved);
      toast("Congratulations on graduating! Your account has been converted to Alumni.");
      navigate("/profile/edit");
      return;
    }

    saveStudentProfile(saved);
    updateAccount(user.id, { name: form.name.trim(), gradYear });
    toast("Profile saved");
    navigate("/profile");
  };

  return (
    <div>
      <h1 className="page-title">Edit Profile</h1>
      <p className="page-sub">This information powers your alumni recommendations.</p>
      <form className="card" onSubmit={submit}>
        <PhotoUpload name={form.name} value={form.photo} onChange={(v) => set("photo", v)} />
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
            <select value={form.year} onChange={(e) => handleYearChange(e.target.value)}>
              <option value="">Select year</option>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
            {errors.year && <small className="field-error">{errors.year}</small>}
          </div>
          <div className="field">
            <label>Expected graduation year</label>
            <input
              type="number"
              min="1990"
              max="2035"
              value={form.gradYear || ""}
              onChange={(e) => { setGradYearTouched(true); set("gradYear", e.target.value); }}
              placeholder={String(suggestGradYear(form.year))}
            />
            {errors.gradYear ? (
              <small className="field-error">{errors.gradYear}</small>
            ) : (
              <small className="muted">Auto-converts to Alumni after {GRADUATION_MONTH_NAME} of this year.</small>
            )}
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
          <label>Bio</label>
          <textarea rows={3} maxLength={300} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="A few lines about you" />
          <small className="muted">{(form.bio || "").length}/300</small>
        </div>
        <div className="field">
          <label>LinkedIn profile link (optional)</label>
          <input value={form.linkedinUrl || ""} onChange={(e) => set("linkedinUrl", e.target.value)} placeholder="https://www.linkedin.com/in/your-name" />
          {errors.linkedinUrl && <small className="field-error">{errors.linkedinUrl}</small>}
        </div>
        <AchievementsEditor value={form.achievements || []} onChange={(v) => set("achievements", v)} linkedinUrl={form.linkedinUrl} />
        <button className="btn btn-primary"><Save size={17} /> Save Profile</button>
      </form>
    </div>
  );
}