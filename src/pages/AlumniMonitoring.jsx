import { useState } from "react";
import { Activity, ChevronDown, ChevronRight, Download, Search } from "lucide-react";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import { useData } from "../context/DataContext";
import { fmtDate } from "../data/constants";
import { WORKSHOP_BADGE, WORKSHOP_STATUS, alumniStats, fmtHours, sessionHours } from "../data/workshops";

const COLS = [
  { key: "totalHours", label: "Total hours" },
  { key: "mentoringHours", label: "Mentoring h" },
  { key: "workshopHours", label: "Workshop h" },
  { key: "students", label: "Students" },
  { key: "sessions", label: "Sessions" },
  { key: "workshops", label: "Workshops" },
  { key: "rating", label: "Rating" },
];

export default function AlumniMonitoring() {
  const { alumni, requests, students, workshops } = useData();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ key: "totalHours", dir: -1 });
  const [open, setOpen] = useState(null);

  const text = q.trim().toLowerCase();
  const rows = alumni
    .filter((a) => a.verified)
    .filter((a) => !text || [a.name, a.company, a.industry].join(" ").toLowerCase().includes(text))
    .map((a) => ({ a, s: alumniStats(a, requests, workshops) }))
    .sort((x, y) => (sort.key === "name" ? x.a.name.localeCompare(y.a.name) * sort.dir : (x.s[sort.key] - y.s[sort.key]) * sort.dir));

  const toggleSort = (key) => setSort((p) => ({ key, dir: p.key === key ? -p.dir : -1 }));
  const arrow = (key) => (sort.key === key ? (sort.dir === -1 ? " ↓" : " ↑") : "");

  const exportCsv = () => {
    const head = ["Name", "Company", "Total hours", "Mentoring hours", "Workshop hours", "Students mentored", "Sessions done", "Workshops conducted", "Upcoming workshops", "Rating"];
    const lines = rows.map(({ a, s }) => [
      a.name, a.company, s.totalHours, s.mentoringHours, s.workshopHours, s.students, s.sessions, s.workshops, s.upcoming, s.rating ? s.rating.toFixed(1) : "",
    ]);
    const csv = [head, ...lines].map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "alumni-monitoring.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Alumni Monitoring</h1>
          <p className="page-sub">Hours given, students mentored and workshops conducted by each alumnus.</p>
        </div>
        <button className="btn btn-outline" onClick={exportCsv} disabled={!rows.length}><Download size={16} /> Download CSV</button>
      </div>

      <div className="opp-filters">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search name, company or industry..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <p className="muted small" style={{ marginBottom: 12 }}>
        Mentoring hours are the hours alumni enter when they mark a request completed. Workshop hours count approved workshops whose date has passed.
      </p>

      {rows.length === 0 ? (
        <EmptyState icon={Activity} title="No alumni found" text="Verified alumni will appear here." />
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th className="sort-th" onClick={() => toggleSort("name")}>Alumnus{arrow("name")}</th>
                {COLS.map((c) => <th key={c.key} className="sort-th num" onClick={() => toggleSort(c.key)}>{c.label}{arrow(c.key)}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ a, s }) => {
                const isOpen = open === a.id;
                const reqs = requests.filter((r) => r.alumniId === a.id && r.status !== "declined");
                const ws = workshops.filter((w) => w.alumniId === a.id);
                return [
                  <tr key={a.id} onClick={() => setOpen(isOpen ? null : a.id)} style={{ cursor: "pointer" }}>
                    <td style={{ minWidth: 230 }}>
                      <div className="cell-person">
                        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        <Avatar name={a.name} size={38} />
                        <div><strong>{a.name}</strong><p className="muted small">{a.role}, {a.company}</p></div>
                      </div>
                    </td>
                    <td className="num"><strong>{fmtHours(s.totalHours)}</strong></td>
                    <td className="num">{fmtHours(s.mentoringHours)}</td>
                    <td className="num">{fmtHours(s.workshopHours)}</td>
                    <td className="num">{s.students}</td>
                    <td className="num">{s.sessions}</td>
                    <td className="num">{s.workshops}{s.upcoming ? <span className="muted small"> (+{s.upcoming} soon)</span> : null}</td>
                    <td className="num">{s.rating ? s.rating.toFixed(1) + " ★" : "—"}</td>
                  </tr>,
                  isOpen && (
                    <tr key={a.id + "d"}>
                      <td colSpan={COLS.length + 1} style={{ background: "var(--primary-soft)" }}>
                        <div className="dash-grid" style={{ padding: "6px 4px" }}>
                          <div>
                            <h4 style={{ marginBottom: 8 }}>Mentorship requests</h4>
                            {reqs.length === 0 ? <p className="muted small">None yet.</p> : reqs.map((r) => (
                              <p key={r.id} className="small" style={{ marginBottom: 6 }}>
                                <strong>{students.find((x) => x.id === r.studentId)?.name || "Student"}</strong>: {r.topic}{" "}
                                <StatusBadge status={r.status} />
                                {r.status === "completed" && <span className="muted"> · {fmtHours(sessionHours(r))} h</span>}
                              </p>
                            ))}
                          </div>
                          <div>
                            <h4 style={{ marginBottom: 8 }}>Workshops</h4>
                            {ws.length === 0 ? <p className="muted small">None proposed.</p> : ws.map((w) => (
                              <p key={w.id} className="small" style={{ marginBottom: 6 }}>
                                <strong>{w.title}</strong> · {fmtDate(w.date)} · {fmtHours(Number(w.hours))} h{" "}
                                <span className={`badge ${WORKSHOP_BADGE[w.status]}`}>{WORKSHOP_STATUS[w.status]}</span>
                              </p>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
