import { useState } from "react";
import { Check, Presentation, X } from "lucide-react";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";
import { WORKSHOP_BADGE, WORKSHOP_STATUS, fmtHours } from "../data/workshops";

export default function WorkshopApprovals() {
  const { user } = useAuth();
  const { workshops, decideWorkshop } = useData();
  const { toast } = useToast();
  const [tab, setTab] = useState("pending");
  const [approve, setApprove] = useState(null);
  const [reject, setReject] = useState(null);
  const [reason, setReason] = useState("");

  const list = workshops.filter((w) => w.status === tab).sort((a, b) => a.date.localeCompare(b.date));
  const count = (s) => workshops.filter((w) => w.status === s).length;

  const doApprove = () => {
    decideWorkshop(approve.id, "approved", "", user.name);
    toast(`“${approve.title}” approved`);
    setApprove(null);
  };
  const doReject = () => {
    if (reason.trim().length < 5) return toast("Please give a short reason for the alumnus", "error");
    decideWorkshop(reject.id, "rejected", reason.trim(), user.name);
    toast(`“${reject.title}” rejected`, "error");
    setReject(null);
    setReason("");
  };

  return (
    <div>
      <h1 className="page-title">Workshop Approvals</h1>
      <p className="page-sub">Alumni workshops go live for students only after you approve them.</p>

      <div className="tabs">
        {Object.keys(WORKSHOP_STATUS).map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {WORKSHOP_STATUS[t]} ({count(t)})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Presentation} title={`No ${WORKSHOP_STATUS[tab].toLowerCase()} workshops`} text="Nothing to show in this list right now." />
      ) : (
        <div className="stack">
          {list.map((w) => (
            <div className="card req-card" key={w.id}>
              <Avatar name={w.alumniName} size={48} />
              <div className="req-body ws-card">
                <div className="req-top">
                  <div>
                    <h3>{w.title}</h3>
                    <p className="muted small">Proposed by {w.alumniName} on {fmtDate(w.createdAt)}</p>
                  </div>
                  <span className={`badge ${WORKSHOP_BADGE[w.status]}`}>{WORKSHOP_STATUS[w.status]}</span>
                </div>
                <p className="muted">{w.description}</p>
                <div className="ws-meta">
                  <span><strong>Date:</strong> {fmtDate(w.date)}</span>
                  <span><strong>Duration:</strong> {fmtHours(Number(w.hours))} h</span>
                  <span><strong>Mode:</strong> {w.mode}</span>
                  <span><strong>Expected students:</strong> {w.expected}</span>
                </div>
                {w.status !== "pending" && (
                  <p className="muted small">{WORKSHOP_STATUS[w.status]} by {w.decidedBy} on {fmtDate(w.decidedAt)}</p>
                )}
                {w.status === "rejected" && w.note && <div className="reject-note">Reason: {w.note}</div>}
                {w.status === "pending" && (
                  <div className="req-actions">
                    <button className="btn btn-success btn-sm" onClick={() => setApprove(w)}><Check size={15} /> Approve</button>
                    <button className="btn btn-danger btn-sm" onClick={() => { setReason(""); setReject(w); }}><X size={15} /> Reject</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {approve && (
        <ConfirmModal
          title="Approve workshop?"
          message={`“${approve.title}” by ${approve.alumniName} will be shown to students.`}
          confirmLabel="Approve" onConfirm={doApprove} onClose={() => setApprove(null)}
        />
      )}
      {reject && (
        <Modal title="Reject workshop" onClose={() => setReject(null)}>
          <p className="muted">“{reject.title}” by {reject.alumniName}. The reason is shown to the alumnus.</p>
          <div className="field" style={{ marginTop: 12 }}>
            <label>Reason</label>
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Please choose a date outside the exam week" />
          </div>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setReject(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={doReject}>Reject</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
