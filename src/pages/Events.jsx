import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, MapPin, Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import Avatar from "../components/Avatar";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import EventModal from "../components/EventModal";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";

const todayStr = () => new Date().toLocaleDateString("en-CA");
const diffDays = (d) =>
  Math.round((new Date(d + "T00:00:00") - new Date(todayStr() + "T00:00:00")) / 86400000);

export default function Events() {
  const { user } = useAuth();
  const { events, invitations, alumni, deleteEvent } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState("upcoming");
  const [editing, setEditing] = useState(null); // null | "new" | an event
  const [deleting, setDeleting] = useState(null);

  const mine = events.filter((e) => e.facultyId === user.id);
  const upcoming = mine.filter((e) => e.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date));
  const past = mine.filter((e) => e.date < todayStr()).sort((a, b) => b.date.localeCompare(a.date));
  const shown = tab === "upcoming" ? upcoming : past;

  const nameOf = (id) => alumni.find((a) => a.id === id)?.name || "Alumnus";
  const guestsOf = (id) => invitations.filter((v) => v.eventId === id);

  const remove = () => {
    deleteEvent(deleting.id);
    toast("Event deleted");
    setDeleting(null);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Events</h1>
          <p className="page-sub">Create your events and track the guests invited to each one.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}><Plus size={17} /> New event</button>
      </div>

      <div className="tabs">
        <button className={"tab" + (tab === "upcoming" ? " active" : "")} onClick={() => setTab("upcoming")}>
          Upcoming ({upcoming.length})
        </button>
        <button className={"tab" + (tab === "past" ? " active" : "")} onClick={() => setTab("past")}>
          Past ({past.length})
        </button>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={CalendarDays} title={tab === "upcoming" ? "No upcoming events" : "No past events"}
          text={tab === "upcoming" ? "Create an event, then invite alumni as guests." : "Events appear here after their date."}>
          {tab === "upcoming" && <button className="btn btn-primary" onClick={() => setEditing("new")}>Create event</button>}
        </EmptyState>
      ) : (
        <div className="stack">
          {shown.map((e) => {
            const guests = guestsOf(e.id);
            const n = (s) => guests.filter((v) => v.status === s).length;
            const d = diffDays(e.date);
            const when = d === 0 ? "Today" : d > 0 ? `In ${d} day${d === 1 ? "" : "s"}` : `${-d} day${d === -1 ? "" : "s"} ago`;
            const dt = new Date(e.date + "T00:00:00");
            return (
              <div className="card event-card" key={e.id}>
                {e.banner && (
                  <img src={e.banner} alt={e.name} style={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 12, marginBottom: 12 }} />
                )}
                <div className="event-top">
                  <div className="event-date">
                    <b>{dt.toLocaleDateString("en-IN", { month: "short" })}</b>
                    <span>{dt.getDate()}</span>
                  </div>
                  <div className="event-info">
                    <div className="event-head">
                      <div>
                        <h3>{e.name}</h3>
                        <div className="meta-row">
                          <span><CalendarDays size={14} /> {fmtDate(e.date)} · {when}</span>
                          <span><MapPin size={14} /> {e.venue}</span>
                        </div>
                      </div>
                      <div className="event-actions">
                        {tab === "upcoming" && (
                          <button className="btn btn-primary btn-sm" onClick={() => navigate(`/guest-finder?event=${e.id}`)}>
                            <UserPlus size={15} /> Invite guests
                          </button>
                        )}
                        <button className="btn btn-outline btn-sm" onClick={() => setEditing(e)}><Pencil size={14} /> Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleting(e)} aria-label="Delete event"><Trash2 size={14} /></button>
                      </div>
                    </div>
                    {e.description && <p className="muted" style={{ marginTop: 8 }}>{e.description}</p>}
                    <div className="chips">
                      <span className="chip chip-green">Confirmed {n("accepted")}</span>
                      <span className="chip">Pending {n("pending")}</span>
                      <span className="chip">Declined {n("declined")}</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 10 }}>
                  {guests.length === 0 ? (
                    <p className="muted small guest-row">No guests invited yet.</p>
                  ) : (
                    guests.map((v) => (
                      <div className="guest-row" key={v.id}>
                        <Avatar name={nameOf(v.alumniId)} size={36} />
                        <div className="mini-text">
                          <strong>{nameOf(v.alumniId)}</strong>
                          <span className="muted small">{v.role}</span>
                        </div>
                        <StatusBadge status={v.status} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && <EventModal event={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmModal
          title="Delete this event?"
          message={`“${deleting.name}” and its ${guestsOf(deleting.id).length} invitation(s) will be deleted.`}
          confirmLabel="Delete" danger
          onConfirm={remove} onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}