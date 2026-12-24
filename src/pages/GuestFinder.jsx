import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Bookmark, Building2, Eye, Search, SearchX, Send, X } from "lucide-react";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import InviteModal from "../components/InviteModal";
import AlumniProfileModal from "../components/AlumniProfileModal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { INDUSTRIES, fmtDate } from "../data/constants";
import { CLASSES, GUEST_LABELS, classifyAlumni, guestStatus } from "../data/faculty";

const ORDER = { available: 0, limited: 1, unavailable: 2 };

export default function GuestFinder() {
  const { user } = useAuth();
  const { alumni, shortlist, toggleShortlist, events } = useData();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [avail, setAvail] = useState("");
  const [cls, setCls] = useState("all");
  const [industry, setIndustry] = useState("");
  const [year, setYear] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [selected, setSelected] = useState([]);
  const [inviting, setInviting] = useState(null);
  const [viewing, setViewing] = useState(null);

  const presetEvent = events.find((e) => String(e.id) === params.get("event") && e.facultyId === user.id) || null;

  const isSaved = (id) => shortlist.some((s) => s.facultyId === user.id && s.alumniId === id);
  const save = (a) => {
    const was = isSaved(a.id);
    toggleShortlist(user.id, a.id);
    toast(was ? `Removed ${a.name} from shortlist` : `${a.name} added to shortlist`);
  };

  const all = alumni
    .filter((a) => a.verified)
    .map((a) => ({ ...a, cls: classifyAlumni(a), guest: guestStatus(a) }));
  const years = [...new Set(all.map((a) => a.gradYear).filter(Boolean))].sort((a, b) => b - a);
  const text = q.trim().toLowerCase();

  const base = all.filter((a) => {
    if (text && ![a.name, a.company, a.role, ...(a.skills || []), ...(a.expertise || [])].join(" ").toLowerCase().includes(text)) return false;
    if (avail && a.guest !== avail) return false;
    if (industry && a.industry !== industry) return false;
    if (year && String(a.gradYear) !== year) return false;
    if (onlySaved && !isSaved(a.id)) return false;
    return true;
  });
  const results = base
    .filter((a) => cls === "all" || a.cls === cls)
    .sort((a, b) => ORDER[a.guest] - ORDER[b.guest] || b.experience - a.experience);

  const countCls = (k) => (k === "all" ? base.length : base.filter((a) => a.cls === k).length);
  const hasFilters = q || avail || industry || year || onlySaved || cls !== "all";
  const clear = () => { setQ(""); setAvail(""); setIndustry(""); setYear(""); setCls("all"); setOnlySaved(false); };
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const selectedAlumni = all.filter((a) => selected.includes(a.id));

  return (
    <div>
      <h1 className="page-title">Find Guests</h1>
      <p className="page-sub">Find alumni for your events by classification and availability, then invite them as guests.</p>

      {presetEvent && (
        <div className="banner">
          <div>
            <strong>Inviting guests for {presetEvent.name}</strong>
            <p className="muted small">{fmtDate(presetEvent.date)} · {presetEvent.venue}. Pick alumni and click Invite.</p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => setParams({})}>Clear event</button>
        </div>
      )}

      <div className="tabs">
        {["all", ...Object.keys(CLASSES)].map((k) => (
          <button key={k} className={"tab" + (cls === k ? " active" : "")} onClick={() => setCls(k)}>
            {k === "all" ? "All" : CLASSES[k].label} ({countCls(k)})
          </button>
        ))}
      </div>

      <div className="opp-filters">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search name, company, role or skill..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="filter-select" value={avail} onChange={(e) => setAvail(e.target.value)}>
          <option value="">Any availability</option>
          {Object.entries(GUEST_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="filter-select" value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="">All industries</option>
          {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
        </select>
        <select className="filter-select" value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Any batch</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
        <button className={"btn btn-sm " + (onlySaved ? "btn-primary" : "btn-outline")} onClick={() => setOnlySaved((v) => !v)}>
          <Bookmark size={15} /> Shortlisted only
        </button>
        {hasFilters && <button className="btn btn-outline btn-sm" onClick={clear}>Clear</button>}
      </div>

      <p className="muted small" style={{ marginBottom: 14 }}>{results.length} alumni found</p>

      {results.length === 0 ? (
        <EmptyState icon={SearchX} title="No alumni match" text="Try another classification or availability.">
          <button className="btn btn-primary" onClick={clear}>Clear filters</button>
        </EmptyState>
      ) : (
        <div className="grid-cards">
          {results.map((a, i) => {
            const off = a.guest === "unavailable";
            const saved = isSaved(a.id);
            return (
              <div key={a.id}
                className={"card guest-card" + (selected.includes(a.id) ? " selected" : "") + (off ? " dim" : "")}
                style={{ animationDelay: `${Math.min(i, 10) * 0.05}s` }}>
                <button className={"bookmark-btn" + (saved ? " on" : "")} onClick={() => save(a)}
                  aria-label={saved ? "Remove from shortlist" : "Add to shortlist"} title={saved ? "Remove from shortlist" : "Add to shortlist"}>
                  <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
                </button>
                <input type="checkbox" className="select-check" aria-label={`Select ${a.name}`}
                  checked={selected.includes(a.id)} disabled={off} onChange={() => toggle(a.id)} />
                <div className="alumni-card-head">
                  <Avatar name={a.name} size={52} />
                  <div className="alumni-meta">
                    <h3>{a.name}</h3>
                    <p className="muted">{a.role || "Recent Graduate"}</p>
                    <p className="muted small"><Building2 size={13} /> {a.company || "Company not added"}</p>
                  </div>
                </div>
                <div className="chips">
                  <span className={`type-badge type-${CLASSES[a.cls].tone}`}>{CLASSES[a.cls].label}</span>
                  <span className={`avail avail-${a.guest}`}>{GUEST_LABELS[a.guest]}</span>
                </div>
                <p className="muted small clamp-2">{a.bio}</p>
                <div className="chips">
                  {a.expertise.slice(0, 3).map((s) => <span className="chip" key={s}>{s}</span>)}
                </div>
                <p className="muted small" style={{ margin: "4px 0 14px" }}>
                  {a.industry || "Alumni"} · Class of {a.gradYear} · {a.experience} yrs experience
                </p>
                <div className="card-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => setViewing(a)}>
                    <Eye size={15} /> View profile
                  </button>
                  <button className="btn btn-primary btn-sm" disabled={off} onClick={() => setInviting([a])}>
                    <Send size={15} /> {off ? "Unavailable" : "Invite"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected.length > 0 && (
        <div className="select-bar">
          <strong>{selected.length} selected</strong>
          <button className="btn btn-primary btn-sm" onClick={() => setInviting(selectedAlumni)}>Invite selected</button>
          <button className="btn btn-outline btn-sm" onClick={() => setSelected([])}><X size={14} /> Clear</button>
        </div>
      )}

      {viewing && (
        <AlumniProfileModal
          alumnus={viewing}
          saved={isSaved(viewing.id)}
          onToggleSave={() => save(viewing)}
          onInvite={(a) => { setViewing(null); setInviting([a]); }}
          onClose={() => setViewing(null)}
        />
      )}

      {inviting && (
        <InviteModal
          people={inviting}
          presetEvent={presetEvent}
          onClose={() => setInviting(null)}
          onSent={() => setSelected([])}
        />
      )}
    </div>
  );
}