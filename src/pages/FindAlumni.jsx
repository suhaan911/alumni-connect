import { useState } from "react";
import { Search, SearchX } from "lucide-react";
import AlumniCard from "../components/AlumniCard";
import RequestModal from "../components/RequestModal";
import EmptyState from "../components/EmptyState";
import { useData } from "../context/DataContext";
import { INDUSTRIES } from "../data/constants";

export default function FindAlumni() {
  const { alumni } = useData();
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [industry, setIndustry] = useState("");
  const [company, setCompany] = useState("");
  const [year, setYear] = useState("");
  const [target, setTarget] = useState(null);

  const list = alumni.filter((a) => a.verified);
  const skills = [...new Set(list.flatMap((a) => a.skills || []))].sort();
  const companies = [...new Set(list.map((a) => a.company).filter(Boolean))].sort();
  const years = [...new Set(list.map((a) => a.gradYear).filter(Boolean))].sort((a, b) => b - a);

  const text = q.trim().toLowerCase();
  const results = list.filter((a) => {
    if (text && ![a.name, a.company, a.role, ...(a.skills || [])].join(" ").toLowerCase().includes(text)) return false;
    if (skill && !(a.skills || []).includes(skill)) return false;
    if (industry && a.industry !== industry) return false;
    if (company && a.company !== company) return false;
    if (year && String(a.gradYear) !== year) return false;
    return true;
  });

  const clear = () => { setQ(""); setSkill(""); setIndustry(""); setCompany(""); setYear(""); };
  const hasFilters = q || skill || industry || company || year;

  return (
    <div>
      <h1 className="page-title">Find Alumni</h1>
      <p className="page-sub">Search verified alumni by skill, industry, company or graduation year.</p>

      <div className="filters">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search name, company, role or skill..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={skill} onChange={(e) => setSkill(e.target.value)}>
          <option value="">All skills</option>
          {skills.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="">All industries</option>
          {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
        </select>
        <select value={company} onChange={(e) => setCompany(e.target.value)}>
          <option value="">All companies</option>
          {companies.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Any year</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
        {hasFilters && <button className="btn btn-outline btn-sm" onClick={clear}>Clear</button>}
      </div>

      <p className="muted small" style={{ marginBottom: 14 }}>{results.length} alumni found</p>

      {results.length === 0 ? (
        <EmptyState icon={SearchX} title="No alumni match your filters" text="Try removing a filter or searching with a different keyword.">
          <button className="btn btn-primary" onClick={clear}>Clear filters</button>
        </EmptyState>
      ) : (
        <div className="grid-cards">
          {results.map((a, i) => (
            <AlumniCard key={a.id} alumnus={a} index={i} onRequest={setTarget} />
          ))}
        </div>
      )}

      {target && <RequestModal alumnus={target} onClose={() => setTarget(null)} />}
    </div>
  );
}