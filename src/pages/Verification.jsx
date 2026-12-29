import { useState } from "react";
import { Check, GraduationCap, ShieldCheck, X } from "lucide-react";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";

const TAB_LABELS = { pending: "Pending", verified: "Approved", rejected: "Rejected", students: "Students" };
const BADGE = { pending: "badge-pending", verified: "badge-accepted", rejected: "badge-declined" };

export default function Verification() {
  const { user: me, users, setUserStatus, updateAccount } = useAuth();
  const { alumni, students, setAlumniVerified, graduateStudent } = useData();
  const { toast } = useToast();
  const [tab, setTab] = useState("pending");
  const [action, setAction] = useState(null); // { user, type: "approve" | "reject" | "graduate" }

  const alumniUsers = users.filter((u) => u.role === "alumni");
  const studentUsers = users.filter((u) => u.role === "student");
  const isStudentsTab = tab === "students";
  const list = isStudentsTab ? studentUsers : alumniUsers.filter((u) => u.status === tab);
  const count = (s) => (s === "students" ? studentUsers.length : alumniUsers.filter((u) => u.status === s).length);

  const confirm = () => {
    const { user: u, type } = action;
    if (type === "approve") {
      // Step 1 of 2: the admin verifies the account, then the HOD gives the final approval
      setUserStatus(u.id, "verified");
      updateAccount(u.id, { decidedBy: me.name, decidedAt: new Date().toLocaleDateString("en-CA"), hodStatus: "pending" });
      setAlumniVerified(u.id, false);
      toast(`${u.name} verified. Waiting for HOD approval`);
    } else if (type === "reject") {
      setUserStatus(u.id, "rejected");
      updateAccount(u.id, { decidedBy: me.name, decidedAt: new Date().toLocaleDateString("en-CA") });
      setAlumniVerified(u.id, false);
      toast(`${u.name} rejected`, "error");
    } else if (type === "graduate") {
      const profile = students.find((s) => s.id === u.id);
      const gradYear = profile?.gradYear || u.gradYear || new Date().getFullYear();
      const res = graduateStudent(u.id, gradYear);
      if (res.ok) toast(`${u.name} converted to verified alumni`);
      else toast(res.error || "Could not convert student", "error");
    }
    setAction(null);
  };

  return (
    <div>
      <h1 className="page-title">Alumni Verification</h1>
      <p className="page-sub">Approve alumni before they become visible to students, or mark graduating students as alumni.</p>

      <div className="tabs">
        {Object.keys(TAB_LABELS).map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {TAB_LABELS[t]} ({count(t)})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={isStudentsTab ? GraduationCap : ShieldCheck}
          title={isStudentsTab ? "No student accounts" : `No ${TAB_LABELS[tab].toLowerCase()} accounts`}
          text="Nothing to show in this list right now."
        />
      ) : isStudentsTab ? (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Student</th><th>Branch</th><th>Year</th><th>Expected grad</th><th>Action</th></tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const p = students.find((s) => s.id === u.id);
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="cell-person">
                        <Avatar name={u.name} size={38} />
                        <div><strong>{u.name}</strong><p className="muted small">{u.email}</p></div>
                      </div>
                    </td>
                    <td>{p?.branch || "—"}</td>
                    <td>{p?.year || "—"}</td>
                    <td>{p?.gradYear || u.gradYear || "—"}</td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => setAction({ user: u, type: "graduate" })}>
                        <GraduationCap size={14} /> Mark as Graduated
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Alumnus</th><th>Company</th><th>Grad year</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const prof = alumni.find((a) => a.id === u.id);
                return (
                <tr key={u.id}>
                  <td>
                    <div className="cell-person">
                      <Avatar name={u.name} size={38} />
                      <div><strong>{u.name}</strong><p className="muted small">{u.email}</p></div>
                    </div>
                  </td>
                  <td>{u.company || prof?.company || "—"}</td>
                  <td>{u.gradYear || prof?.gradYear || "—"}</td>
                  <td><span className={`badge ${BADGE[u.status]}`}>{TAB_LABELS[u.status]}</span>{u.decidedBy && <p className="muted small">by {u.decidedBy}</p>}{u.hodStatus === "pending" && <p className="muted small">Awaiting HOD</p>}{u.hodStatus === "approved" && <p className="muted small">HOD approved</p>}{u.hodStatus === "rejected" && <p className="muted small">HOD rejected</p>}</td>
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {action && (
        <ConfirmModal
          title={
            action.type === "approve"
              ? "Approve alumnus?"
              : action.type === "reject"
                ? "Reject alumnus?"
                : "Mark student as graduated?"
          }
          message={
            action.type === "approve"
              ? `${action.user.name} will be verified and sent to the HOD for final approval. They become visible to students after the HOD approves.`
              : action.type === "reject"
                ? `${action.user.name} will not be able to use the platform.`
                : `${action.user.name} will be converted to a verified Alumni account and their existing profile details will be carried over.`
          }
          confirmLabel={
            action.type === "approve"
              ? "Approve"
              : action.type === "reject"
                ? "Reject"
                : "Convert to Alumni"
          }
          danger={action.type === "reject"}
          onConfirm={confirm} onClose={() => setAction(null)}
        />
      )}
    </div>
  );
}