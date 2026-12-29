import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, CheckCheck, Inbox, MessageSquare, X } from "lucide-react";
import Avatar from "../components/Avatar";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";

const TABS = ["all", "pending", "accepted", "declined", "completed"];

export default function IncomingRequests() {
  const { user } = useAuth();
  const { requests, students, alumni, updateRequestStatus } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState("all");
  const [finishing, setFinishing] = useState(null); // request being completed
  const [hours, setHours] = useState("1");

  const mine = requests
    .filter((r) => r.alumniId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const shown = tab === "all" ? mine : mine.filter((r) => r.status === tab);
  const count = (t) => (t === "all" ? mine.length : mine.filter((r) => r.status === t).length);

  const act = (id, status, msg, type, extra) => { updateRequestStatus(id, status, extra); toast(msg, type); };

  return (
    <div>
      <h1 className="page-title">Incoming Requests</h1>
      <p className="page-sub">Review mentorship requests from students.</p>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)} ({count(t)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Inbox} title="No requests here" text="Requests from students will appear here." />
      ) : (
        <div className="stack">
          {shown.map((r) => {
            const s = students.find((x) => x.id === r.studentId);
            const fallbackAlumnus = !s ? alumni.find((x) => x.id === r.studentId) : null;
            const person = s || fallbackAlumnus;
            const name = person?.name || "Student";
            const meta = s ? `${s.branch} · ${s.year}` : fallbackAlumnus ? `${fallbackAlumnus.branch ? fallbackAlumnus.branch + " · " : ""}Class of ${fallbackAlumnus.gradYear}` : "";
            return (
              <div className="card req-card" key={r.id}>
                <Avatar name={name} size={48} />
                <div className="req-body">
                  <div className="req-top">
                    <div>
                      <h3>{name}</h3>
                      <p className="muted small">{meta}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  {person?.skills?.length > 0 && <div className="chips">{person.skills.map((k) => <span className="chip" key={k}>{k}</span>)}</div>}
                  <p><strong>{r.topic}</strong></p>
                  <p className="muted">{r.purpose}</p>
                  <p className="muted small" style={{ marginTop: 6 }}>Received {fmtDate(r.createdAt)}{r.status === "completed" ? ` · ${typeof r.hours === "number" ? r.hours : 1} h mentoring` : ""}</p>
                  {r.feedback && (
                    <div className="feedback-box">
                      <span className="stars-static">{"★".repeat(r.feedback.rating)}{"☆".repeat(5 - r.feedback.rating)}</span>
                      {r.feedback.comment && <span className="muted"> “{r.feedback.comment}”</span>}
                    </div>
                  )}

                  <div className="req-actions">
                    {r.status === "pending" && (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => act(r.id, "accepted", `Accepted ${name}'s request`)}>
                          <Check size={15} /> Accept
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => act(r.id, "declined", `Declined ${name}'s request`, "error")}>
                          <X size={15} /> Decline
                        </button>
                      </>
                    )}
                    {r.status === "accepted" && (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/messages?req=${r.id}`)}>
                          <MessageSquare size={15} /> Open chat
                        </button>
                        {finishing === r.id ? (
                          <span className="hours-box">
                            <label>Hours spent</label>
                            <input type="number" min="0.5" max="50" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} />
                            <button className="btn btn-success btn-sm" onClick={() => {
                              const h = Number(hours);
                              if (!h || h <= 0 || h > 50) return toast("Enter the hours spent (0.5 to 50)", "error");
                              act(r.id, "completed", "Marked as completed", undefined, { hours: h });
                              setFinishing(null);
                            }}>Save</button>
                            <button className="btn btn-outline btn-sm" onClick={() => setFinishing(null)}>Cancel</button>
                          </span>
                        ) : (
                          <button className="btn btn-outline btn-sm" onClick={() => { setHours("1"); setFinishing(r.id); }}>
                            <CheckCheck size={15} /> Mark completed
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}