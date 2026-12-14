import { useEffect } from "react";
import { Bookmark, Send, X } from "lucide-react";
import Avatar from "./Avatar";
import StatusBadge from "./StatusBadge";
import { useData } from "../context/DataContext";
import { ACH_TYPES } from "../data/achievements";
import { fmtDate } from "../data/constants";
import { CLASSES, GUEST_LABELS, classifyAlumni, guestStatus } from "../data/faculty";

export default function AlumniProfileModal({ alumnus: a, saved, onToggleSave, onInvite, onClose }) {
  const { invitations, achievements } = useData();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const cls = classifyAlumni(a);
  const guest = guestStatus(a);
  const history = invitations
    .filter((v) => v.alumniId === a.id)
    .sort((x, y) => y.eventDate.localeCompare(x.eventDate));
  const accepted = history.filter((v) => v.status === "accepted").length;
  const posts = achievements
    .filter((x) => x.alumniId === a.id)
    .sort((x, y) => y.date.localeCompare(x.date))
    .slice(0, 5);
  const off = guest === "unavailable";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal card profile-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Alumni Profile</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="profile-head">
          <Avatar name={a.name} size={72} src={a.photo || ""} />
          <div>
            <h2 style={{ fontSize: "1.3rem" }}>{a.name}</h2>
            <p className="muted">{a.role} at {a.company}</p>
            <div className="chips" style={{ marginBottom: 0 }}>
              <span className={`type-badge type-${CLASSES[cls].tone}`}>{CLASSES[cls].label}</span>
              <span className={`avail avail-${guest}`}>{GUEST_LABELS[guest]}</span>
            </div>
          </div>
        </div>

        <div className="profile-stats">
          <div className="profile-stat"><strong>{history.length}</strong><span>Invitations</span></div>
          <div className="profile-stat"><strong>{accepted}</strong><span>Accepted</span></div>
          <div className="profile-stat"><strong>{a.experience}</strong><span>Yrs experience</span></div>
          <div className="profile-stat"><strong>{a.gradYear}</strong><span>Batch</span></div>
        </div>

        <div className="profile-section">
          <h4>About</h4>
          <p className="muted">{a.bio || "No bio added yet."}</p>
        </div>

        <div className="profile-section">
          <h4>Skills</h4>
          <div className="chips" style={{ margin: 0 }}>{a.skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
        </div>

        <div className="profile-section">
          <h4>Expertise</h4>
          <div className="chips" style={{ margin: 0 }}>{a.expertise.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
        </div>

        {a.topics?.length > 0 && (
          <div className="profile-section">
            <h4>Topics they can speak on</h4>
            <div className="chips" style={{ margin: 0 }}>{a.topics.map((s) => <span className="chip chip-green" key={s}>{s}</span>)}</div>
          </div>
        )}

        {posts.length > 0 && (
          <div className="profile-section">
            <h4>Achievements & certificates</h4>
            {posts.map((p) => (
              <div className="history-row" key={p.id}>
                <div>
                  <strong>{p.title}</strong>
                  <p className="muted small">{ACH_TYPES[p.type]?.label} · {fmtDate(p.date)}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="profile-section">
          <h4>Details</h4>
          <ul className="info-list">
            <li><span>Industry</span><strong>{a.industry}</strong></li>
            <li><span>Branch</span><strong>{a.branch || "—"}</strong></li>
            <li><span>Graduation year</span><strong>{a.gradYear}</strong></li>
          </ul>
        </div>

        <div className="profile-section">
          <h4>Event history</h4>
          {history.length === 0 ? (
            <p className="muted">No invitations yet. This would be their first time as a guest.</p>
          ) : (
            history.map((v) => (
              <div className="history-row" key={v.id}>
                <div>
                  <strong>{v.eventName}</strong>
                  <p className="muted small">{v.role} · {fmtDate(v.eventDate)} · invited by {v.facultyName}</p>
                </div>
                <StatusBadge status={v.status} />
              </div>
            ))
          )}
        </div>

        <div className="modal-actions" style={{ marginTop: 20 }}>
          <button className="btn btn-outline" onClick={onToggleSave}>
            <Bookmark size={16} fill={saved ? "currentColor" : "none"} /> {saved ? "Shortlisted" : "Add to shortlist"}
          </button>
          <button className="btn btn-primary" disabled={off} onClick={() => onInvite(a)}>
            <Send size={16} /> {off ? "Not available" : "Invite as guest"}
          </button>
        </div>
      </div>
    </div>
  );
}
