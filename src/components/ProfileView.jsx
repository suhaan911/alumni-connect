import { useState } from "react";
import { Link } from "react-router-dom";
import { Info, LayoutGrid, Pencil } from "lucide-react";
import Avatar from "./Avatar";
import AchievementsSection from "./AchievementsSection";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { AVAILABILITY } from "../data/constants";

function ChipList({ title, items, green }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="profile-section">
      <h4>{title}</h4>
      <div className="chips" style={{ margin: 0 }}>
        {items.map((s) => <span className={"chip" + (green ? " chip-green" : "")} key={s}>{s}</span>)}
      </div>
    </div>
  );
}

export default function ProfileView({ person: p, kind, actions, topExtra }) {
  const { user } = useAuth();
  const { achievements } = useData();
  const isAlumni = kind === "alumni";
  const [tab, setTab] = useState(isAlumni ? "posts" : "about");
  const postCount = achievements.filter((a) => a.alumniId === p.id).length;

  // Only the account holder can edit: the logged-in user must be this exact profile
  const isOwner = user.id === p.id && user.role === kind;

  const stats = isAlumni
    ? [{ v: postCount, l: "Posts" }, { v: p.gradYear, l: "Batch" }, { v: `${p.experience} yrs`, l: "Experience" }]
    : [{ v: p.skills?.length || 0, l: "Skills" }, { v: p.interests?.length || 0, l: "Interests" }, { v: p.year || "—", l: "Year" }];

  const subtitle = isAlumni ? `${p.role} at ${p.company}` : p.branch || "Student";

  return (
    <div>
      <div className="card ig-head">
        <div className="ig-photo">
          <Avatar name={p.name} size={150} src={p.photo || ""} />
        </div>
        <div className="ig-main">
          <h1>{p.name}</h1>
          <p className="ig-sub">{subtitle}</p>

          <div className="ig-stats">
            {stats.map((s) => (
              <div className="ig-stat" key={s.l}><strong>{s.v}</strong><span>{s.l}</span></div>
            ))}
          </div>

          {p.bio ? (
            <p className="ig-bio">{p.bio}</p>
          ) : (
            isOwner && <p className="ig-bio muted">Add a short bio so people know who you are.</p>
          )}

          <div className="chips" style={{ margin: "8px 0 0" }}>
            {isAlumni && p.industry && <span className="chip">{p.industry}</span>}
            {isAlumni && p.availability && <span className={`avail avail-${p.availability}`}>{AVAILABILITY[p.availability]} for mentoring</span>}
            {!isAlumni && p.targetRole && <span className="chip">Aiming for: {p.targetRole}</span>}
            {!isAlumni && p.targetIndustry && <span className="chip">{p.targetIndustry}</span>}
          </div>

          <div className="ig-actions">
            {isOwner ? (
              <Link to="/profile/edit" className="btn btn-outline btn-sm"><Pencil size={15} /> Edit Profile</Link>
            ) : (
              actions
            )}
          </div>
        </div>
      </div>

      {topExtra}

      {isAlumni && (
        <div className="ig-tabs">
          <button className={"ig-tab" + (tab === "posts" ? " active" : "")} onClick={() => setTab("posts")}>
            <LayoutGrid size={16} /> Achievements
          </button>
          <button className={"ig-tab" + (tab === "about" ? " active" : "")} onClick={() => setTab("about")}>
            <Info size={16} /> About
          </button>
        </div>
      )}

      {isAlumni && tab === "posts" ? (
        <AchievementsSection alumniId={p.id} isOwner={isOwner} />
      ) : (
        <div className="card">
          <ChipList title="Skills" items={p.skills} />
          {isAlumni ? (
            <>
              <ChipList title="Expertise" items={p.expertise} />
              <ChipList title="Topics they can mentor on" items={p.topics} green />
              <div className="profile-section">
                <h4>Details</h4>
                <ul className="info-list">
                  <li><span>Industry</span><strong>{p.industry}</strong></li>
                  <li><span>Branch</span><strong>{p.branch || "—"}</strong></li>
                  <li><span>Graduation year</span><strong>{p.gradYear}</strong></li>
                  <li><span>Experience</span><strong>{p.experience} yrs</strong></li>
                  <li><span>Time for mentoring</span><strong>{p.hoursPerWeek} hrs/week</strong></li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <ChipList title="Interests" items={p.interests} />
              <div className="profile-section">
                <h4>Details</h4>
                <ul className="info-list">
                  <li><span>Branch</span><strong>{p.branch || "—"}</strong></li>
                  <li><span>Year</span><strong>{p.year || "—"}</strong></li>
                  <li><span>Target role</span><strong>{p.targetRole || "—"}</strong></li>
                  <li><span>Target industry</span><strong>{p.targetIndustry || "—"}</strong></li>
                </ul>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
