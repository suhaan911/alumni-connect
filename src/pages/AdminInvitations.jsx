import { useState } from "react";
import { CheckCircle2, Clock, Mail, Search, Trash2, XCircle } from "lucide-react";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";

const TABS = ["all", "pending", "accepted", "declined"];

export default function AdminInvitations() {
  const { invitations, alumni, withdrawInvitation } = useData();
  const { toast } = useToast();
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [removing, setRemoving] = useState(null);

  const nameOf = (id) => alumni.find((a) => a.id === id)?.name || "Alumnus";
  const count = (s) => (s === "all" ? invitations.length : invitations.filter((v) => v.status === s).length);
  const text = q.trim().toLowerCase();

  const list = invitations
    .filter((v) => tab === "all" || v.status === tab)
    .filter((v) => !text || [v.eventName, v.facultyName, nameOf(v.alumniId), v.venue].join(" ").toLowerCase().includes(text))
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));

  const remove = () => {
    withdrawInvitation(removing.id);
    toast("Invitation removed");
    setRemoving(null);
  };

  return (
    <div>
      <h1 className="page-title">Guest Invitations</h1>
      <p className="page-sub">All faculty invitations to alumni across the platform.</p>

      <div className="stat-grid">
        <StatCard icon={Mail} label="Total Invitations" value={count("all")} delay={0.05} />
        <StatCard icon={Clock} label="Pending" value={count("pending")} tone="amber" delay={0.12} />
        <StatCard icon={CheckCircle2} label="Accepted" value={count("accepted")} tone="green" delay={0.19} />
        <StatCard icon={XCircle} label="Declined" value={count("declined")} tone="sky" delay={0.26} />
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)} ({count(t)})
          </button>
        ))}
      </div>

      <div className="opp-filters">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search event, faculty or alumnus..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Mail} title="No invitations found" text="Nothing matches this view." />
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Event</th><th>Date</th><th>Faculty</th><th>Alumnus</th><th>Role</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id}>
                  <td><strong>{v.eventName}</strong><p className="muted small">{v.venue}</p></td>
                  <td>{fmtDate(v.eventDate)}</td>
                  <td>{v.facultyName}</td>
                  <td>{nameOf(v.alumniId)}</td>
                  <td>{v.role}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => setRemoving(v)}><Trash2 size={14} /> Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {removing && (
        <ConfirmModal
          title="Remove this invitation?"
          message={`The invitation for “${removing.eventName}” sent to ${nameOf(removing.alumniId)} will be deleted.`}
          confirmLabel="Remove" danger
          onConfirm={remove} onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}