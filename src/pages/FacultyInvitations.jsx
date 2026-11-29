import { useState } from "react";
import { Link } from "react-router-dom";
import { Award, CalendarDays, Mail, MapPin } from "lucide-react";
import Avatar from "../components/Avatar";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import ConfirmModal from "../components/ConfirmModal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";

const TABS = ["all", "pending", "accepted", "declined"];

export default function FacultyInvitations() {
  const { user } = useAuth();
  const { invitations, alumni, withdrawInvitation } = useData();
  const { toast } = useToast();
  const [tab, setTab] = useState("all");
  const [removing, setRemoving] = useState(null);

  const mine = invitations
    .filter((v) => v.facultyId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const shown = tab === "all" ? mine : mine.filter((v) => v.status === tab);
  const count = (t) => (t === "all" ? mine.length : mine.filter((v) => v.status === t).length);

  const withdraw = () => {
    withdrawInvitation(removing.id);
    toast("Invitation withdrawn");
    setRemoving(null);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Invitations</h1>
          <p className="page-sub">Track the guests you have invited and their replies.</p>
        </div>
        <Link to="/guest-finder" className="btn btn-primary"><Mail size={17} /> New invitation</Link>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)} ({count(t)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Mail} title="No invitations here" text="Find alumni and invite them to your event.">
          <Link to="/guest-finder" className="btn btn-primary">Find guests</Link>
        </EmptyState>
      ) : (
        <div className="stack">
          {shown.map((v) => {
            const a = alumni.find((x) => x.id === v.alumniId);
            return (
              <div className="card req-card" key={v.id}>
                <Avatar name={a?.name || "Alumnus"} size={48} />
                <div className="req-body">
                  <div className="req-top">
                    <div>
                      <h3>{a?.name || "Alumnus"}</h3>
                      <p className="muted small">{a ? `${a.role} · ${a.company}` : ""}</p>
                    </div>
                    <StatusBadge status={v.status} />
                  </div>
                  <p style={{ marginTop: 8 }}><strong>{v.eventName}</strong></p>
                  <div className="meta-row">
                    <span><CalendarDays size={14} /> {fmtDate(v.eventDate)}</span>
                    <span><MapPin size={14} /> {v.venue}</span>
                    <span><Award size={14} /> {v.role}</span>
                  </div>
                  {v.message && <p className="muted" style={{ marginTop: 6 }}>{v.message}</p>}
                  <p className="muted small" style={{ marginTop: 6 }}>Sent on {fmtDate(v.createdAt)}</p>
                  {v.status === "pending" && (
                    <div className="req-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => setRemoving(v)}>Withdraw</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {removing && (
        <ConfirmModal
          title="Withdraw invitation?"
          message={`The invitation for “${removing.eventName}” will be removed.`}
          confirmLabel="Withdraw" danger
          onConfirm={withdraw} onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}