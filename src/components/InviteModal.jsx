import { useState } from "react";
import { AlertCircle } from "lucide-react";
import Modal from "./Modal";
import Avatar from "./Avatar";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";
import { GUEST_ROLES } from "../data/faculty";

export default function InviteModal({ people, presetEvent, onClose, onSent }) {
  const { user } = useAuth();
  const { events, invitations, addEvent, sendInvitations } = useData();
  const { toast } = useToast();
  const today = new Date().toLocaleDateString("en-CA");

  const upcoming = events
    .filter((e) => e.facultyId === user.id && e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const options = presetEvent && !upcoming.some((e) => e.id === presetEvent.id) ? [presetEvent, ...upcoming] : upcoming;

  const [eventId, setEventId] = useState(
    presetEvent ? String(presetEvent.id) : options[0] ? String(options[0].id) : "new"
  );
  const [newEv, setNewEv] = useState({ name: "", date: "", venue: "", description: "" });
  const [role, setRole] = useState("Guest of Honour");
  const [message, setMessage] = useState("");
  const [checked, setChecked] = useState({});
  const [errors, setErrors] = useState({});

  const isNew = eventId === "new";
  const chosen = options.find((e) => String(e.id) === eventId);
  const date = isNew ? newEv.date : chosen?.date;

  // Other invitations for the same alumnus on the same date
  const clashesOf = (id) =>
    !date
      ? []
      : invitations.filter(
          (v) =>
            v.alumniId === id &&
            v.eventDate === date &&
            v.eventId !== chosen?.id &&
            (v.status === "accepted" || v.status === "pending")
        );
  const already = (id) =>
    !isNew && invitations.some((v) => v.alumniId === id && v.eventId === chosen?.id && v.status !== "declined");
  const hard = (id) => clashesOf(id).some((v) => v.status === "accepted");
  const isOn = (id) => (already(id) ? false : checked[id] ?? !hard(id));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (isNew) {
      if (!newEv.name.trim()) err.name = "Event name is required";
      if (!newEv.date) err.date = "Pick the event date";
      else if (newEv.date < today) err.date = "Date cannot be in the past";
      if (!newEv.venue.trim()) err.venue = "Venue is required";
    }
    const ids = people.filter((p) => isOn(p.id)).map((p) => p.id);
    if (ids.length === 0) err.form = "Select at least one alumnus to invite.";
    setErrors(err);
    if (Object.keys(err).length) return;

    const ev = isNew
      ? addEvent({
          facultyId: user.id, facultyName: user.name, name: newEv.name.trim(), date: newEv.date,
          venue: newEv.venue.trim(), description: newEv.description.trim(),
        })
      : chosen;

    const res = sendInvitations({
      alumniIds: ids, event: ev, role, message: message.trim(), facultyId: user.id, facultyName: user.name,
    });
    if (res.sent === 0) return setErrors({ form: "These alumni already have an active invitation for this event." });

    toast(`${res.sent} invitation${res.sent === 1 ? "" : "s"} sent for ${ev.name}`);
    onSent?.();
    onClose();
  };

  return (
    <Modal title={people.length === 1 ? "Invite as Guest" : `Invite ${people.length} Alumni`} onClose={onClose}>
      {errors.form && <div className="error">{errors.form}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Event</label>
          <select value={eventId} onChange={(e) => { setEventId(e.target.value); setChecked({}); }}>
            {options.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name} · {fmtDate(ev.date)}</option>
            ))}
            <option value="new">+ Create a new event</option>
          </select>
        </div>

        {isNew && (
          <>
            <div className="field">
              <label>Event name</label>
              <input value={newEv.name} onChange={(e) => setNewEv({ ...newEv, name: e.target.value })} placeholder="e.g. Annual Day 2026" />
              {errors.name && <small className="field-error">{errors.name}</small>}
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Date</label>
                <input type="date" min={today} value={newEv.date} onChange={(e) => { setNewEv({ ...newEv, date: e.target.value }); setChecked({}); }} />
                {errors.date && <small className="field-error">{errors.date}</small>}
              </div>
              <div className="field">
                <label>Venue</label>
                <input value={newEv.venue} onChange={(e) => setNewEv({ ...newEv, venue: e.target.value })} placeholder="e.g. Main Auditorium" />
                {errors.venue && <small className="field-error">{errors.venue}</small>}
              </div>
            </div>
          </>
        )}

        {!isNew && chosen && (
          <p className="muted small" style={{ marginBottom: 14 }}>{fmtDate(chosen.date)} · {chosen.venue}</p>
        )}

        <div className="field">
          <label>Invite as</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            {GUEST_ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>

        <div className="field" style={{ marginBottom: 6 }}><label>Guests</label></div>
        <div className="person-list">
          {people.map((p) => {
            const clashes = clashesOf(p.id);
            const acc = clashes.find((v) => v.status === "accepted");
            const pend = clashes.find((v) => v.status === "pending");
            return (
              <label className="person-row" key={p.id}>
                <input type="checkbox" checked={isOn(p.id)} disabled={already(p.id)}
                  onChange={(e) => setChecked((c) => ({ ...c, [p.id]: e.target.checked }))} />
                <Avatar name={p.name} size={32} />
                <div>
                  <strong>{p.name}</strong>
                  {already(p.id) && <span className="clash soft"><AlertCircle size={13} /> Already invited to this event</span>}
                  {!already(p.id) && acc && (
                    <span className="clash hard"><AlertCircle size={13} /> Already accepted “{acc.eventName}” on this date</span>
                  )}
                  {!already(p.id) && !acc && pend && (
                    <span className="clash soft"><AlertCircle size={13} /> Has a pending invitation for “{pend.eventName}” on this date</span>
                  )}
                </div>
              </label>
            );
          })}
        </div>

        <div className="field">
          <label>Message (optional)</label>
          <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)}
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