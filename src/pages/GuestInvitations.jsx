import { useState } from "react";
import { AlertCircle, Award, CalendarDays, Check, Mail, MapPin, X } from "lucide-react";
import Avatar from "../components/Avatar";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";

const TABS = ["all", "pending", "accepted", "declined"];

export default function GuestInvitations() {
  const { user } = useAuth();
  const { invitations, respondInvitation } = useData();
  const { toast } = useToast();
  const [tab, setTab] = useState("all");

  const mine = invitations
    .filter((v) => v.alumniId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const shown = tab === "all" ? mine : mine.filter((v) => v.status === tab);
  const count = (t) => (t === "all" ? mine.length : mine.filter((v) => v.status === t).length);

  // An event you already accepted on the same date
  const clashFor = (v) =>
    mine.find((o) => o.id !== v.id && o.eventDate === v.eventDate && o.status === "accepted");

  const reply = (v, status) => {
    respondInvitation(v.id, status);
    toast(status === "accepted" ? `You accepted: ${v.eventName}` : `You declined: ${v.eventName}`,
      status === "accepted" ? "success" : "error");
  };

  return (
    <div>
      <h1 className="page-title">Guest Invitations</h1>
      <p className="page-sub">Invitations from faculty to speak or be a guest at college events.</p>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)} ({count(t)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Mail} title="No invitations here" text="When faculty invite you to an event, it will appear here." />
      ) : (
        <div className="stack">
          {shown.map((v) => {
            const clash = v.status === "pending" ? clashFor(v) : null;
            return (
              <div className="card req-card" key={v.id}>
                <Avatar name={v.facultyName} size={48} />
                <div className="req-body">
                  <div className="req-top">
                    <div>
                      <h3>{v.eventName}</h3>
                      <p className="muted small">Invited by {v.facultyName}</p>
                    </div>
                    <StatusBadge status={v.status} />
                  </div>
                  <div className="meta-row">
                    <span><CalendarDays size={14} /> {fmtDate(v.eventDate)}</span>
                    <span><MapPin size={14} /> {v.venue}</span>
                    <span><Award size={14} /> {v.role}</span>
                  </div>
                  {v.message && <p className="muted" style={{ marginTop: 6 }}>{v.message}</p>}
                  {clash && (
                    <p className="clash hard" style={{ marginTop: 8 }}>
                      <AlertCircle size={14} /> You already accepted “{clash.eventName}” on this date.
                    </p>
                  )}
                  <p className="muted small" style={{ marginTop: 6 }}>Received {fmtDate(v.createdAt)}</p>
                  {v.status === "pending" && (
                    <div className="req-actions">
                      <button className="btn btn-success btn-sm" onClick={() => reply(v, "accepted")}>
                        <Check size={15} /> {clash ? "Accept anyway" : "Accept"}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => reply(v, "declined")}><X size={15} /> Decline</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}