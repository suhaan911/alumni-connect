import { Briefcase, CalendarDays, Clock, GraduationCap, Sparkles, Users } from "lucide-react";
import { OPP_TYPES, daysLeft, fmtDate, matchingSkills } from "../data/constants";

const ICONS = { internship: GraduationCap, job: Briefcase, referral: Users, event: CalendarDays };

export default function OpportunityCard({ opp, profile, actions, index = 0 }) {
  const Icon = ICONS[opp.type] || Briefcase;
  const left = daysLeft(opp.deadline);
  const closed = left < 0;
  const matched = matchingSkills(opp, profile);
  const label = opp.type === "event" ? "Event on" : "Apply by";

  let note = "";
  if (closed) note = " · Closed";
  else if (left === 0) note = " · Today";
  else if (left <= 7) note = ` · ${left} day${left === 1 ? "" : "s"} left`;

  return (
    <div className={"card opp-card" + (closed ? " closed" : "")} style={{ animationDelay: `${Math.min(index, 10) * 0.05}s` }}>
      <div className="opp-top">
        <span className={`type-badge type-${opp.type}`}><Icon size={14} /> {OPP_TYPES[opp.type]}</span>
        {matched.length > 0 && !closed && <span className="relevant"><Sparkles size={13} /> Relevant for you</span>}
      </div>
      <h3>{opp.title}</h3>
      <p className="muted small">{opp.company} · Posted by {opp.postedByName}</p>
      <p className="opp-desc">{opp.description}</p>
      <div className="chips">
        {opp.skills.map((s) => (
          <span key={s} className={"chip" + (matched.includes(s) ? " chip-green" : "")}>{s}</span>
        ))}
      </div>
      <div className="opp-foot">
        <span className={"deadline" + (closed ? " over" : left <= 7 ? " soon" : "")}>
          <Clock size={14} /> {label} {fmtDate(opp.deadline)}{note}
        </span>
        {actions && <div className="opp-actions">{actions}</div>}
      </div>
    </div>
  );
}