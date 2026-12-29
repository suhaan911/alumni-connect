import { useState } from "react";
import { Pencil, Presentation, Trash2 } from "lucide-react";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";
import { WORKSHOP_BADGE, WORKSHOP_MODES, WORKSHOP_STATUS, fmtHours } from "../data/workshops";

const EMPTY = { title: "", description: "", date: "", hours: "2", mode: WORKSHOP_MODES[0], expected: "50" };

function WorkshopForm({ initial, onSave, onClose }) {
  const [f, setF] = useState(initial || EMPTY);
  const [err, setErr] = useState({});
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const today = new Date().toLocaleDateString("en-CA");

  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (!f.title.trim()) x.title = "Title is required";
    if (f.description.trim().length < 20) x.description = "Describe the workshop (at least 20 characters)";
    if (!f.date) x.date = "Pick a date";
    else if (f.date < today) x.date = "Date cannot be in the past";
    const h = Number(f.hours);
    if (!h || h <= 0 || h > 12) x.hours = "Enter hours between 0.5 and 12";
    const n = Number(f.expected);
    if (!n || n < 1) x.expected = "Enter the expected number of students";
    setErr(x);
    if (Object.keys(x).length) return;
    onSave({ ...f, title: f.title.trim(), description: f.description.trim(), hours: h, expected: n });
  };

  return (
    <Modal title={initial ? "Edit workshop" : "Propose a workshop"} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field"><label>Title</label>
          <input value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Resume and LinkedIn Workshop" />
          {err.title && <small className="field-error">{err.title}</small>}</div>
        <div className="field"><label>What will students learn?</label>
          <textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} />
          {err.description && <small className="field-error">{err.description}</small>}</div>
        <div className="form-grid">
          <div className="field"><label>Date</label>
            <input type="date" min={today} value={f.date} onChange={(e) => set("date", e.target.value)} />
            {err.date && <small className="field-error">{err.date}</small>}</div>
          <div className="field"><label>Duration (hours)</label>
            <input type="number" step="0.5" min="0.5" max="12" value={f.hours} onChange={(e) => set("hours", e.target.value)} />
            {err.hours && <small className="field-error">{err.hours}</small>}</div>
          <div className="field"><label>Mode</label>
            <select value={f.mode} onChange={(e) => set("mode", e.target.value)}>
              {WORKSHOP_MODES.map((m) => <option key={m}>{m}</option>)}
            </select></div>
          <div className="field"><label>Expected students</label>
            <input type="number" min="1" value={f.expected} onChange={(e) => set("expected", e.target.value)} />
            {err.expected && <small className="field-error">{err.expected}</small>}</div>
        </div>
        <p className="muted small">The workshop is sent to the Head of Department. It is shown to students only after approval.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">{initial ? "Resubmit for approval" : "Send for approval"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function MyWorkshops() {
  const { user } = useAuth();
  const { workshops, addWorkshop, updateWorkshop, deleteWorkshop } = useData();
  const { toast } = useToast();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const mine = workshops.filter((w) => w.alumniId === user.id).sort((a, b) => b.date.localeCompare(a.date));

  const save = (data) => {
    if (editing === "new") {
      addWorkshop({ ...data, alumniId: user.id, alumniName: user.name });
      toast("Sent to the HOD for approval");
    } else {
      updateWorkshop({ ...editing, ...data });
      toast("Resubmitted for approval");
    }
    setEditing(null);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">My Workshops</h1>
          <p className="page-sub">Propose a workshop for students. The HOD must approve it before it goes live.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}><Presentation size={17} /> Propose workshop</button>
      </div>

      {mine.length === 0 ? (
        <EmptyState icon={Presentation} title="No workshops yet" text="Propose your first workshop for students." />
      ) : (
        <div className="stack">
          {mine.map((w) => (
            <div className="card ws-card" key={w.id}>
              <div className="req-top">
                <div><h3>{w.title}</h3><p className="muted small">{fmtDate(w.date)} · {fmtHours(Number(w.hours))} h · {w.mode} · {w.expected} students expected</p></div>
                <span className={`badge ${WORKSHOP_BADGE[w.status]}`}>{WORKSHOP_STATUS[w.status]}</span>
              </div>
              <p className="muted">{w.description}</p>
              {w.status === "approved" && <p className="muted small">Approved by {w.decidedBy}. Students can see it.</p>}
              {w.status === "pending" && <p className="muted small">Waiting for the HOD.</p>}
              {w.status === "rejected" && <div className="reject-note">Rejected by {w.decidedBy}: {w.note}</div>}
              {w.status !== "approved" && (
                <div className="req-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => setEditing(w)}><Pencil size={14} /> {w.status === "rejected" ? "Edit and resubmit" : "Edit"}</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleting(w)}><Trash2 size={14} /></button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {editing && <WorkshopForm initial={editing === "new" ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmModal title="Delete workshop?" message={`“${deleting.title}” will be removed.`} confirmLabel="Delete" danger
          onConfirm={() => { deleteWorkshop(deleting.id); toast("Workshop deleted"); setDeleting(null); }} onClose={() => setDeleting(null)} />
      )}
    </div>
  );
}
