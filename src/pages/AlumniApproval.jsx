import { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";

const TABS = { pending: "Waiting for you", approved: "Approved", rejected: "Rejected" };
const BADGE = { pending: "badge-pending", approved: "badge-accepted", rejected: "badge-declined" };
const today = () => new Date().toLocaleDateString("en-CA");

export default function AlumniApproval() {
  const { user: me, users, setUserStatus, updateAccount } = useAuth();
  const { alumni, setAlumniVerified } = useData();
  const { toast } = useToast();
  const [tab, setTab] = useState("pending");
  const [approve, setApprove] = useState(null);
  const [reject, setReject] = useState(null);
  const [reason, setReason] = useState("");

  // Only alumni that the admin has already verified come to the HOD
  const mine = users.filter((u) => u.role === "alumni" && u.hodStatus);
  const list = mine.filter((u) => u.hodStatus === tab);

  const doApprove = () => {
    updateAccount(approve.id, { hodStatus: "approved", hodDecidedBy: me.name, hodDecidedAt: today(), hodNote: "" });
    setAlumniVerified(approve.id, true);
    toast(`${approve.name} approved. Now visible to students`);
    setApprove(null);
  };
  const doReject = () => {
    if (reason.trim().length < 5) return toast("Please give a short reason", "error");
    updateAccount(reject.id, { hodStatus: "rejected", hodDecidedBy: me.name, hodDecidedAt: today(), hodNote: reason.trim() });
    setUserStatus(reject.id, "rejected");
    setAlumniVerified(reject.id, false);
    toast(`${reject.name} rejected`, "error");
    setReject(null);
    setReason("");
  };

  return (
    <div>
      <h1 className="page-title">Alumni Approval</h1>
      <p className="page-sub">Final approval for alumni already verified by the administrator. Approved alumni become visible to students.</p>

      <div className="tabs">
        {Object.keys(TABS).map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {TABS[t]} ({mine.filter((u) => u.hodStatus === t).length})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="Nothing here" text={tab === "pending" ? "No alumni are waiting for your approval." : "No alumni in this list yet."} />
      ) : (
        <div className="stack">
          {list.map((u) => {
            const p = alumni.find((a) => a.id === u.id);
            return (
              <div className="card req-card" key={u.id}>
                <Avatar name={u.name} size={52} />
                <div className="req-body ws-card">
                  <div className="req-top">
                    <div>
                      <h3>{u.name}</h3>
                      <p className="muted small">{u.email}</p>
                    </div>
                    <span className={`badge ${BADGE[u.hodStatus]}`}>{TABS[u.hodStatus] === "Waiting for you" ? "Pending" : TABS[u.hodStatus]}</span>
                  </div>
                  <div className="ws-meta">
                    <span><strong>Company:</strong> {p?.company || u.company || "—"}</span>
                    <span><strong>Role:</strong> {p?.role || "—"}</span>
                    <span><strong>Graduation year:</strong> {p?.gradYear || u.gradYear || "—"}</span>
                    <span><strong>Industry:</strong> {p?.industry || "—"}</span>
                  </div>
                  {p?.skills?.length > 0 && <div className="chips">{p.skills.map((k) => <span className="chip" key={k}>{k}</span>)}</div>}
                  <p className="muted small">Verified by administrator {u.decidedBy || "—"}{u.decidedAt ? ` on ${fmtDate(u.decidedAt)}` : ""}</p>
                  {u.hodStatus !== "pending" && <p className="muted small">{TABS[u.hodStatus]} by {u.hodDecidedBy} on {fmtDate(u.hodDecidedAt)}</p>}
                  {u.hodStatus === "rejected" && u.hodNote && <div className="reject-note">Reason: {u.hodNote}</div>}
                  {u.hodStatus === "pending" && (
                    <div className="req-actions">
                      <button className="btn btn-success btn-sm" onClick={() => setApprove(u)}><Check size={15} /> Approve</button>
                      <button className="btn btn-danger btn-sm" onClick={() => { setReason(""); setReject(u); }}><X size={15} /> Reject</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {approve && (
        <ConfirmModal title="Approve alumnus?" message={`${approve.name} will become visible to students and can start mentoring.`}
          confirmLabel="Approve" onConfirm={doApprove} onClose={() => setApprove(null)} />
      )}
      {reject && (
        <Modal title="Reject alumnus" onClose={() => setReject(null)}>
          <p className="muted">{reject.name} will not be able to use the platform. The reason is shown to them.</p>
          <div className="field" style={{ marginTop: 12 }}>
            <label>Reason</label>
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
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
