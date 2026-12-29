import { useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Grid3x3, Pencil, User } from "lucide-react";
import Avatar from "../components/Avatar";
import AchievementsGrid from "../components/AchievementsGrid";
import LinkedInMark from "../components/LinkedInMark";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { handleFromEmail } from "../data/profile";
import { AVAILABILITY } from "../data/constants";
import { hasIncompleteAlumniProfile } from "../services/graduation";
import "../profile.css";

function Chips({ title, items, tone }) {
  if (!items?.length) return null;
  return (
    <>
      <h3 style={{ marginTop: 14 }}>{title}</h3>
      <div className="chips">{items.map((s) => <span className={`chip${tone ? ` chip-${tone}` : ""}`} key={s}>{s}</span>)}</div>
    </>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const { alumni, students, requests, events } = useData();
  const isAlumni = user.role === "alumni";
  const isStaff = ["faculty", "hod", "admin"].includes(user.role);
  const p = isStaff ? user : (isAlumni ? alumni : students).find((x) => x.id === user.id);
  const [tab, setTab] = useState("achievements");
  const todayStr = new Date().toLocaleDateString("en-CA");
  const completedEvents = isStaff
    ? events.filter((e) => e.facultyId === user.id && e.date < todayStr).sort((a, b) => b.date.localeCompare(a.date))
    : [];

  const mine = requests.filter((r) => (isAlumni ? r.alumniId : r.studentId) === user.id);
  const ratings = mine.filter((r) => r.feedback).map((r) => r.feedback.rating);
  const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "–";
  const items = p?.achievements || [];

  const stats = isAlumni
    ? [
        [items.length, "Achievements"],
        [mine.filter((r) => r.status === "completed").length, "Sessions"],
        [avg, "Rating"],
      ]
    : [
        [items.length, "Posts"],
        [mine.length, "Requests"],
        [mine.filter((r) => r.status === "accepted").length, "Accepted"],
      ];

  const staffLabel = user.role === "hod" ? "Head of Department" : user.role === "faculty" ? "Faculty" : "Administrator";
  const headline = isStaff
    ? (p?.designation ? `${p.designation}${p.department ? ` · ${p.department}` : ""}` : p?.department || staffLabel)
    : isAlumni
      ? p?.role ? `${p.role}${p.company ? ` at ${p.company}` : ""}` : "Recent Graduate"
      : p?.branch ? `${p.year ? p.year + " · " : ""}${p.branch}` : "Student";

  return (
    <div className="pf">
      {isAlumni && p?.convertedFromStudent && hasIncompleteAlumniProfile(p) && (
        <div className="banner">
          <div>
            <strong>Congratulations on graduating!</strong>
            <p className="muted small">Your account is now a verified Alumni account. Add your current company, role, and industry to complete your profile.</p>
          </div>
          <Link to="/profile/edit" className="btn btn-primary btn-sm">Complete profile</Link>
        </div>
      )}

      <div className="card pf-card">
        <div className="pf-top">
          <div className="pf-ring"><Avatar name={user.name} size={140} src={p?.photo || ""} /></div>
          <div className="pf-info">
            <div className="pf-name-row">
              <h1>{p?.name || user.name}</h1>
              {isAlumni && p?.verified && <BadgeCheck size={20} className="pf-verified" aria-label="Verified" />}
            </div>
            <p className="pf-handle">@{handleFromEmail(user.email)}</p>
            {!isStaff && (
              <ul className="pf-stats">
                {stats.map(([n, l]) => <li key={l}><strong>{n}</strong><span>{l}</span></li>)}
              </ul>
            )}
            <p className="pf-headline">{headline}</p>
            <p className="pf-bio">{p?.bio || (p ? "No bio yet. Tap Edit Profile to add one." : "Your profile is not set up yet.")}</p>
            <div className="pf-links">
              {isAlumni && p?.availability && <span className={`avail avail-${p.availability}`}>{AVAILABILITY[p.availability]}</span>}
              {p?.linkedinUrl && (
                <a className="pf-link" href={p.linkedinUrl} target="_blank" rel="noreferrer noopener">
                  <LinkedInMark size={14} /> LinkedIn
                </a>
              )}
            </div>
          </div>
        </div>
        <Link to="/profile/edit" className="btn btn-primary pf-edit"><Pencil size={16} /> Edit Profile</Link>
      </div>

      {isStaff && completedEvents.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h2 style={{ marginBottom: 12, fontSize: "1.1rem" }}>Completed Events ({completedEvents.length})</h2>
          <div className="pf-grid">
            {completedEvents.map((e) => (
              <div className="card" key={e.id} style={{ padding: 14 }}>
                {e.banner && (
                  <img src={e.banner} alt={e.name} style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 10, marginBottom: 10 }} />
                )}
                <strong>{e.name}</strong>
                <p className="muted small" style={{ marginTop: 4 }}>{e.date} · {e.venue}</p>
                {e.description && <p className="small" style={{ marginTop: 6 }}>{e.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {!isStaff && (
        <div className="pf-tabs" role="tablist">
          <button role="tab" aria-selected={tab === "achievements"} className={tab === "achievements" ? "active" : ""} onClick={() => setTab("achievements")}>
            <Grid3x3 size={16} /> {isAlumni ? "Achievements" : "Posts"}
          </button>
          <button role="tab" aria-selected={tab === "about"} className={tab === "about" ? "active" : ""} onClick={() => setTab("about")}>
            <User size={16} /> About
          </button>
        </div>
      )}

      {tab === "achievements" ? (
        <AchievementsGrid
          items={items}
          empty={
            <div className="card empty-state">
              <h3>No achievements yet</h3>
              <p>{isAlumni ? "Add certificates, awards and LinkedIn posts so students can see your journey." : "Add your certificates, projects and LinkedIn posts to show what you have done."}</p>
              <Link to="/profile/edit" className="btn btn-primary btn-sm">Add achievements</Link>
            </div>
          }
        />
      ) : (
        <div className="card">
          {p ? (
            <>
              <Chips title="Skills" items={p.skills} />
              {isAlumni ? (
                <>
                  <Chips title="Expertise" items={p.expertise} />
                  <Chips title="Mentoring topics" items={p.topics} tone="green" />
                  <ul className="info-list">
                    <li><span>Industry</span><strong>{p.industry || "–"}</strong></li>
                    <li><span>Graduation year</span><strong>{p.gradYear}</strong></li>
                    <li><span>Branch</span><strong>{p.branch || "–"}</strong></li>
                    <li><span>Experience</span><strong>{p.experience} yrs</strong></li>
                  </ul>
                </>
              ) : (
                <>
                  <Chips title="Interests" items={p.interests} tone="green" />
                  <ul className="info-list">
                    <li><span>Target role</span><strong>{p.targetRole || "–"}</strong></li>
                    <li><span>Target industry</span><strong>{p.targetIndustry || "–"}</strong></li>
                    <li><span>Expected graduation</span><strong>{p.gradYear || user.gradYear || "–"}</strong></li>
                  </ul>
                  <p className="muted small" style={{ marginTop: 12 }}>
                    Already graduated? <Link to="/account" style={{ color: "var(--primary)", fontWeight: 600 }}>Convert to Alumni in Account settings</Link>.
                  </p>
                </>
              )}
            </>
          ) : (
            <p className="muted">Open Edit Profile to add your details.</p>
          )}
        </div>
      )}
    </div>
  );
}
