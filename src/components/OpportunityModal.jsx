import { useState } from "react";
import Modal from "./Modal";
import TagInput from "./TagInput";
import { OPP_TYPES } from "../data/constants";

export default function OpportunityModal({ opp, defaultCompany = "", onSave, onClose }) {
  const [form, setForm] = useState(
    () => opp || { type: "internship", title: "", company: defaultCompany, description: "", skills: [], deadline: "" }
  );
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const today = new Date().toLocaleDateString("en-CA");

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.title.trim()) err.title = "Title is required";
    if (!form.company.trim()) err.company = "Company or organiser is required";
    if (form.description.trim().length < 20) err.description = "Add a short description (at least 20 characters)";
    if (!form.deadline) err.deadline = "Pick a date";
    else if (!opp && form.deadline < today) err.deadline = "Date cannot be in the past";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSave({ ...form, title: form.title.trim(), company: form.company.trim(), description: form.description.trim() });
  };

  return (
    <Modal title={opp ? "Edit Posting" : "New Posting"} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label>Type</label>
          <select value={form.type} onChange={(e) => set("type", e.target.value)}>
            {Object.entries(OPP_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Title</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Backend Engineering Intern" />
          {errors.title && <small className="field-error">{errors.title}</small>}
        </div>
        <div className="field">
          <label>Company / organiser</label>
          <input value={form.company} onChange={(e) => set("company", e.target.value)} />
          {errors.company && <small className="field-error">{errors.company}</small>}
        </div>
        <div className="field">
          <label>Description</label>
          <textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
          {errors.description && <small className="field-error">{errors.description}</small>}
        </div>
        <div className="field">
          <label>Required skills</label>
          <TagInput value={form.skills} onChange={(v) => set("skills", v)} placeholder="Type a skill and press Enter" />
        </div>
        <div className="field">
          <label>{form.type === "event" ? "Event date" : "Deadline"}</label>
          <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
          {errors.deadline && <small className="field-error">{errors.deadline}</small>}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">{opp ? "Save Changes" : "Post"}</button>
        </div>
      </form>
    </Modal>
  );
}