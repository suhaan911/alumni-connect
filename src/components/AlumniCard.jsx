import { Link } from "react-router-dom";
import { Building2, GraduationCap, Send } from "lucide-react";
import Avatar from "./Avatar";
import MatchRing from "./MatchRing";
import { AVAILABILITY } from "../data/constants";

export default function AlumniCard({ alumnus: a, match, onRequest, index = 0 }) {
  return (
    <div className="card alumni-card" style={{ animationDelay: `${Math.min(index, 10) * 0.05}s` }}>
      <div className="alumni-card-head">
        <Avatar name={a.name} size={52} />
        <div className="alumni-meta">
          <h3><Link to={`/alumni/${a.id}`}>{a.name}</Link></h3>
          <p className="muted">{a.role || "Recent Graduate"}</p>
          <p className="muted small"><Building2 size={13} /> {a.company || "Company not added"}</p>
        </div>
        {match && <MatchRing value={match.score} />}
      </div>

      <div className="chips">
        {a.skills.slice(0, 4).map((s) => <span className="chip" key={s}>{s}</span>)}
      </div>

      {match && match.reasons.length > 0 && (
        <div className="chips">
          {match.reasons.map((r) => <span className="chip chip-green" key={r}>{r}</span>)}
        </div>
      )}

      <div className="alumni-foot">
        <span className={`avail avail-${a.availability}`}>{AVAILABILITY[a.availability]}</span>
        <span className="muted small"><GraduationCap size={13} /> {a.industry || "Alumni"} · Class of {a.gradYear}</span>
      </div>

      <div className="card-actions">
        <Link to={`/alumni/${a.id}`} className="btn btn-outline btn-sm">View Profile</Link>
        <button className="btn btn-primary btn-sm" disabled={a.availability === "unavailable"} onClick={() => onRequest(a)}>
          <Send size={15} /> Request
        </button>
      </div>
    </div>
  );
}