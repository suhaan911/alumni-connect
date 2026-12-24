import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Send, UserX } from "lucide-react";
import Avatar from "../components/Avatar";
import AchievementsGrid from "../components/AchievementsGrid";
import LinkedInMark from "../components/LinkedInMark";
import MatchRing from "../components/MatchRing";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import RequestModal from "../components/RequestModal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { computeMatch } from "../services/matching";
import { AVAILABILITY } from "../data/constants";

export default function AlumniDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { alumni, students, requests } = useData();
  const [open, setOpen] = useState(false);

  const a = alumni.find((x) => String(x.id) === id);
  if (!a) return <EmptyState icon={UserX} title="Alumnus not found" text="This profile does not exist." />;

  const me = students.find((s) => s.id === user.id);
  const match = me ? computeMatch(me, a) : null;
  const existing = requests.find(
    (r) => r.studentId === user.id && r.alumniId === a.id && (r.status === "pending" || r.status === "accepted")
  );

  return (
    <div>
      <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={18} /> Back</button>

      <div className="card detail-head">
        <Avatar name={a.name} size={84} />
        <div className="detail-title">
          <h1>{a.name}</h1>
          <p>{a.role ? `${a.role}${a.company ? ` at ${a.company}` : ""}` : "Recent Graduate"}</p>
          <span className={`avail avail-${a.availability}`}>{AVAILABILITY[a.availability]}</span>
          {a.linkedinUrl && (
            <a className="pf-link" style={{ marginLeft: 8 }} href={a.linkedinUrl} target="_blank" rel="noreferrer noopener">
              <LinkedInMark size={14} /> LinkedIn
            </a>
          )}
        </div>
        <div className="detail-cta">
          {existing ? (
            <div style={{ textAlign: "center" }}>
              <p className="muted small" style={{ marginBottom: 6 }}>Your request</p>
              <StatusBadge status={existing.status} />
            </div>
          ) : (
            <button className="btn btn-primary" disabled={a.availability === "unavailable"} onClick={() => setOpen(true)}>
              <Send size={17} /> Request Mentorship
            </button>
          )}
        </div>
      </div>

      <div className="detail-grid">
        <div className="stack">
          <div className="card">
            <h3>About</h3>
            <p className="muted" style={{ marginTop: 8 }}>{a.bio || "No bio added yet."}</p>
          </div>
          <div className="card">
            <h3>Achievements</h3>
            <div style={{ marginTop: 10 }}>
              <AchievementsGrid items={a.achievements || []} empty={<p className="muted">No achievements added yet.</p>} />
            </div>
          </div>
          <div className="card">
            <h3>Skills</h3>
            <div className="chips">{a.skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
            <h3 style={{ marginTop: 14 }}>Expertise</h3>
            <div className="chips">{a.expertise.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
            <h3 style={{ marginTop: 14 }}>Mentoring topics</h3>
            <div className="chips">{a.topics.map((s) => <span className="chip chip-green" key={s}>{s}</span>)}</div>
          </div>
        </div>

        <div className="stack">
          {match && (
            <div className="card" style={{ textAlign: "center" }}>
              <h3>Match with you</h3>
              <div style={{ display: "flex", justifyContent: "center", margin: "14px 0" }}>
                <MatchRing value={match.score} size={96} />
              </div>
              <div className="chips" style={{ justifyContent: "center" }}>
                {match.reasons.map((r) => <span className="chip chip-green" key={r}>{r}</span>)}
              </div>
            </div>
          )}
          <div className="card">
            <h3>Details</h3>
            <ul className="info-list">
              <li><span>Industry</span><strong>{a.industry || "–"}</strong></li>
              <li><span>Graduation year</span><strong>{a.gradYear}</strong></li>
              <li><span>Branch</span><strong>{a.branch || "–"}</strong></li>
              <li><span>Experience</span><strong>{a.experience} yrs</strong></li>
              <li><span>Time for mentoring</span><strong>{a.hoursPerWeek} hrs/week</strong></li>
            </ul>
          </div>
        </div>
      </div>

      {open && <RequestModal alumnus={a} onClose={() => setOpen(false)} />}
    </div>
  );
}