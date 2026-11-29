import { useState } from "react";
import { Building2, Search, SearchX, Send, X } from "lucide-react";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import InviteModal from "../components/InviteModal";
import { useData } from "../context/DataContext";
import { INDUSTRIES } from "../data/constants";
import { CLASSES, GUEST_LABELS, classifyAlumni, guestStatus } from "../data/faculty";

const ORDER = { available: 0, limited: 1, unavailable: 2 };

export default function GuestFinder() {
  const { alumni } = useData();
  const [q, setQ] = useState("");
  const [avail, setAvail] = useState("");
  const [cls, setCls] = useState("all");
  const [industry, setIndustry] = useState("");
  const [year, setYear] = useState("");
  const [selected, setSelected] = useState([]);
  const [inviting, setInviting] = useState(null);

  const all = alumni
    .filter((a) => a.verified)
    .map((a) => ({ ...a, cls: classifyAlumni(a), guest: guestStatus(a) }));
  const years = [...new Set(all.map((a) => a.gradYear))].sort((a, b) => b - a);
  const text = q.trim().toLowerCase();

  const base = all.filter((a) => {
    if (text && ![a.name, a.company, a.role, ...a.skills, ...a.expertise].join(" ").toLowerCase().includes(text)) return false;
    if (avail && a.guest !== avail) return false;
    if (industry && a.industry !== industry) return false;
    if (year && String(a.gradYear) !== year) return false;
    return true;
  });
  const results = base
    .filter((a) => cls === "all" || a.cls === cls)
    .sort((a, b) => ORDER[a.guest] - ORDER[b.guest] || b.experience - a.experience);

  const countCls = (k) => (k === "all" ? base.length : base.filter((a) => a.cls === k).length);
  const hasFilters = q || avail || industry || year || cls !== "all";
  const clear = () => { setQ(""); setAvail(""); setIndustry(""); setYear(""); setCls("all"); };
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const selectedAlumni = all.filter((a) => selected.includes(a.id));

  return (
    <div>
      <h1 className="page-title">Find Guests</h1>
      <p className="page-sub">Find alumni for your events by classification and availability, then invite them as guests.</p>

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
            return (
              <div key={a.id}
                className={"card guest-card" + (selected.includes(a.id) ? " selected" : "") + (off ? " dim" : "")}
                style={{ animationDelay: `${Math.min(i, 10) * 0.05}s` }}>
                <input type="checkbox" className="select-check" aria-label={`Select ${a.name}`}
                  checked={selected.includes(a.id)} disabled={off} onChange={() => toggle(a.id)} />
                <div className="alumni-card-head">
                  <Avatar name={a.name} size={52} />
                  <div className="alumni-meta">
                    <h3>{a.name}</h3>
                    <p className="muted">{a.role}</p>
                    <p className="muted small"><Building2 size={13} /> {a.company}</p>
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
                  {a.industry} · Class of {a.gradYear} · {a.experience} yrs experience
                </p>
                <div className="card-actions">
                  <button className="btn btn-primary btn-sm" disabled={off} onClick={() => setInviting([a])}>
                    <Send size={15} /> {off ? "Not available" : "Invite as guest"}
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

      {inviting && (
        <InviteModal people={inviting} onClose={() => setInviting(null)} onSent={() => setSelected([])} />
      )}
    </div>
  );
}