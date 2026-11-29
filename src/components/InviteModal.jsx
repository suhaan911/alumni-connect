import { useState } from "react";
import Modal from "./Modal";
import Avatar from "./Avatar";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { GUEST_ROLES } from "../data/faculty";

export default function InviteModal({ people, onClose, onSent }) {
  const { user } = useAuth();
  const { sendInvitations } = useData();
  const { toast } = useToast();
  const today = new Date().toLocaleDateString("en-CA");
  const [form, setForm] = useState({ eventName: "", eventDate: "", venue: "", role: "Guest of Honour", message: "" });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.eventName.trim()) err.eventName = "Event name is required";
    if (!form.eventDate) err.eventDate = "Pick the event date";
    else if (form.eventDate < today) err.eventDate = "Date cannot be in the past";
    if (!form.venue.trim()) err.venue = "Venue is required";
    setErrors(err);
    if (Object.keys(err).length) return;

    const res = sendInvitations({
      facultyId: user.id,
      facultyName: user.name,
      alumniIds: people.map((p) => p.id),
      eventName: form.eventName.trim(),
      eventDate: form.eventDate,
      venue: form.venue.trim(),
      role: form.role,
      message: form.message.trim(),
    });

    if (res.sent === 0) {
      return setErrors({ form: "These alumni already have an active invitation for this event." });
    }
    toast(
      `${res.sent} invitation${res.sent === 1 ? "" : "s"} sent` +
        (res.skipped ? ` (${res.skipped} already invited)` : "")
    );
    onSent?.();
    onClose();
  };

  return (
    <Modal title={people.length === 1 ? "Invite as Guest" : `Invite ${people.length} Alumni`} onClose={onClose}>
      <div className="chips" style={{ marginTop: 0 }}>
        {people.map((p) => (
          <span key={p.id} className="chip" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Avatar name={p.name} size={20} /> {p.name}
          </span>
        ))}
      </div>
      {errors.form && <div className="error">{errors.form}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Event name</label>
          <input value={form.eventName} onChange={(e) => set("eventName", e.target.value)} placeholder="e.g. Annual Day 2026" />
          {errors.eventName && <small className="field-error">{errors.eventName}</small>}
        </div>
        <div className="form-grid">
          <div className="field">
            <label>Event date</label>
            <input type="date" min={today} value={form.eventDate} onChange={(e) => set("eventDate", e.target.value)} />
            {errors.eventDate && <small className="field-error">{errors.eventDate}</small>}
          </div>
          <div className="field">
            <label>Invited as</label>
            <select value={form.role} onChange={(e) => set("role", e.target.value)}>
              {GUEST_ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label>Venue</label>
          <input value={form.venue} onChange={(e) => set("venue", e.target.value)} placeholder="e.g. Main Auditorium" />
          {errors.venue && <small className="field-error">{errors.venue}</small>}
        </div>
        <div className="field">
          <label>Message (optional)</label>
          <textarea rows={3} value={form.message} onChange={(e) => set("message", e.target.value)}
            placeholder="A short note on why you would like them to join..." />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">Send Invitation{people.length > 1 ? "s" : ""}</button>
        </div>
      </form>
    </Modal>
  );
}