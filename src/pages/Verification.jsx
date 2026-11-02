import { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";

const TAB_LABELS = { pending: "Pending", verified: "Approved", rejected: "Rejected" };
const BADGE = { pending: "badge-pending", verified: "badge-accepted", rejected: "badge-declined" };

export default function Verification() {
  const { users, setUserStatus } = useAuth();
  const { setAlumniVerified } = useData();
  const { toast } = useToast();
  const [tab, setTab] = useState("pending");
  const [action, setAction] = useState(null); // { user, type: "approve" | "reject" }

  const alumniUsers = users.filter((u) => u.role === "alumni");
  const list = alumniUsers.filter((u) => u.status === tab);
  const count = (s) => alumniUsers.filter((u) => u.status === s).length;

  const confirm = () => {
    const { user: u, type } = action;
    if (type === "approve") {
      setUserStatus(u.id, "verified");
      setAlumniVerified(u.id, true);
      toast(`${u.name} approved`);
    } else {
      setUserStatus(u.id, "rejected");
      setAlumniVerified(u.id, false);
      toast(`${u.name} rejected`, "error");
    }
    setAction(null);
  };

  return (
    <div>
      <h1 className="page-title">Alumni Verification</h1>
      <p className="page-sub">Approve alumni before they become visible to students.</p>

      <div className="tabs">
        {Object.keys(TAB_LABELS).map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {TAB_LABELS[t]} ({count(t)})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={ShieldCheck} title={`No ${TAB_LABELS[tab].toLowerCase()} accounts`} text="Nothing to show in this list right now." />
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Alumnus</th><th>Company</th><th>Grad year</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="cell-person">
                      <Avatar name={u.name} size={38} />
                      <div><strong>{u.name}</strong><p className="muted small">{u.email}</p></div>
                    </div>
                  </td>
                  <td>{u.company || "—"}</td>
                  <td>{u.gradYear || "—"}</td>
                  <td><span className={`badge ${BADGE[u.status]}`}>{TAB_LABELS[u.status]}</span></td>
                  <td>
                    <div className="row-actions">
                      {u.status !== "verified" && (
                        <button className="btn btn-success btn-sm" onClick={() => setAction({ user: u, type: "approve" })}>
                          <Check size={14} /> Approve
                        </button>
                      )}
                      {u.status === "pending" && (
                        <button className="btn btn-danger btn-sm" onClick={() => setAction({ user: u, type: "reject" })}>
                          <X size={14} /> Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {action && (
        <ConfirmModal
          title={action.type === "approve" ? "Approve alumnus?" : "Reject alumnus?"}
          message={
            action.type === "approve"
              ? `${action.user.name} will become visible to students and can start mentoring.`
              : `${action.user.name} will not be able to use the platform.`
          }
          confirmLabel={action.type === "approve" ? "Approve" : "Reject"}
          danger={action.type === "reject"}
          onConfirm={confirm} onClose={() => setAction(null)}
        />
      )}
    </div>
  );
}