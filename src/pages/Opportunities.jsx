import { useState } from "react";
import { Search, SearchX, Sparkles } from "lucide-react";
import OpportunityCard from "../components/OpportunityCard";
import EmptyState from "../components/EmptyState";
import { CardSkeletons, useFakeLoad } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { OPP_TYPES, daysLeft, fmtDate, matchingSkills } from "../data/constants";
import { isUpcoming } from "../data/workshops";

const TABS = ["all", "internship", "job", "referral", "event"];

export default function Opportunities() {
  const { user } = useAuth();
  const { opportunities, students, workshops } = useData();
  const loading = useFakeLoad(500);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [onlyRelevant, setOnlyRelevant] = useState(false);

  const me = students.find((s) => s.id === user.id);
  const text = q.trim().toLowerCase();

  const list = opportunities
    .filter((o) => (tab === "all" ? true : o.type === tab))
    .filter((o) => !text || [o.title, o.company, ...o.skills].join(" ").toLowerCase().includes(text))
    .filter((o) => !onlyRelevant || matchingSkills(o, me).length > 0)
    .sort((a, b) => {
      const ca = daysLeft(a.deadline) < 0, cb = daysLeft(b.deadline) < 0;
      if (ca !== cb) return ca ? 1 : -1;                       // closed ones last
      const ra = matchingSkills(a, me).length > 0, rb = matchingSkills(b, me).length > 0;
      if (ra !== rb) return ra ? -1 : 1;                       // relevant first
      return a.deadline.localeCompare(b.deadline);             // then nearest deadline
    });

  const count = (t) => (t === "all" ? opportunities.length : opportunities.filter((o) => o.type === t).length);

  return (
    <div>
      <h1 className="page-title">Opportunities</h1>
      <p className="page-sub">Internships, jobs, referrals and events shared by alumni.</p>

      {workshops.filter(isUpcoming).length > 0 && (
        <div className="card ws-strip">
          <h3>Upcoming workshops</h3>
          <div className="mini-list">
            {workshops.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date)).map((w) => (
              <div key={w.id} className="mini-row">
                <div className="mini-text">
                  <strong>{w.title}</strong>
                  <span className="muted small">{w.alumniName} · {fmtDate(w.date)} · {w.hours} h · {w.mode}</span>
                </div>
                <span className="badge badge-accepted">Approved by HOD</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t === "all" ? "All" : OPP_TYPES[t] + "s"} ({count(t)})
          </button>
        ))}
      </div>

      <div className="opp-filters">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search title, company or skill..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {me && (
          <button className={"btn btn-sm " + (onlyRelevant ? "btn-primary" : "btn-outline")} onClick={() => setOnlyRelevant((v) => !v)}>
            <Sparkles size={15} /> Relevant for me
          </button>
        )}
      </div>

      {loading ? (
        <CardSkeletons />
      ) : list.length === 0 ? (
        <EmptyState icon={SearchX} title="No opportunities found" text="Try another category or search term." />
      ) : (
        <div className="grid-cards">
          {list.map((o, i) => <OpportunityCard key={o.id} opp={o} profile={me} index={i} />)}
        </div>
      )}
    </div>
  );
}