import { Link } from "react-router-dom";
import { ArrowRight, Clock, GraduationCap, Presentation, ShieldCheck, Users, UserCheck } from "lucide-react";
import Avatar from "../components/Avatar";
import BarChart from "../components/BarChart";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { fmtDate } from "../data/constants";
import { alumniStats, fmtHours, isConducted } from "../data/workshops";

function CardHead({ title, to, linkText = "View all" }) {
  return (
    <div className="card-head">
      <h3>{title}</h3>
      {to && <Link to={to} className="link-more">{linkText} <ArrowRight size={14} /></Link>}
    </div>
  );
}

export default function HodDashboard() {
  const { user, users } = useAuth();
  const { alumni, requests, workshops } = useData();

  const verified = alumni.filter((a) => a.verified);
  const rows = verified.map((a) => ({ a, s: alumniStats(a, requests, workshops) }));
  const totalHours = rows.reduce((n, r) => n + r.s.totalHours, 0);
  const studentsHelped = new Set(
    requests.filter((r) => r.status === "accepted" || r.status === "completed").map((r) => r.studentId)
  ).size;
  const pendingAlumni = users.filter((u) => u.role === "alumni" && u.status === "verified" && u.hodStatus === "pending");
  const pendingWs = workshops.filter((w) => w.status === "pending");
  const top = [...rows].sort((x, y) => y.s.totalHours - x.s.totalHours).slice(0, 6).filter((r) => r.s.totalHours > 0);

  return (
    <div>
      <h1 className="page-title">HOD Dashboard</h1>
      <p className="page-sub">{user.department || "Department"}: approve alumni and workshops, and monitor alumni contribution.</p>

      <div className="stat-grid">
        <StatCard icon={Users} label="Verified Alumni" value={verified.length} delay={0.05} />
        <StatCard icon={ShieldCheck} label="Alumni Awaiting Approval" value={pendingAlumni.length} tone="amber" delay={0.12} />
        <StatCard icon={Clock} label="Total Hours Given" value={Math.round(totalHours * 10) / 10} tone="green" delay={0.19} />
        <StatCard icon={UserCheck} label="Students Mentored" value={studentsHelped} tone="sky" delay={0.26} />
        <StatCard icon={Presentation} label="Workshops Conducted" value={workshops.filter(isConducted).length} delay={0.33} />
        <StatCard icon={GraduationCap} label="Workshops Awaiting Approval" value={pendingWs.length} tone="amber" delay={0.4} />
      </div>

      <div className="dash-grid">
        <div className="card">
          <CardHead title="Needs your approval: alumni" to="/hod/alumni" linkText="Open approvals" />
          {pendingAlumni.length === 0 ? (
            <p className="muted">No alumni are waiting for approval.</p>
          ) : (
            <div className="mini-list">
              {pendingAlumni.slice(0, 5).map((u) => (
                <Link key={u.id} to="/hod/alumni" className="mini-row">
                  <Avatar name={u.name} size={42} />
                  <div className="mini-text">
                    <strong>{u.name}</strong>
                    <span className="muted small">{u.company || alumni.find((a) => a.id === u.id)?.company || "Alumni account"}</span>
                  </div>
                  <span className="badge badge-pending">Pending</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <CardHead title="Needs your approval: workshops" to="/hod/workshops" linkText="Open workshops" />
          {pendingWs.length === 0 ? (
            <p className="muted">No workshops are waiting for approval.</p>
          ) : (
            <div className="mini-list">
              {pendingWs.slice(0, 5).map((w) => (
                <Link key={w.id} to="/hod/workshops" className="mini-row">
                  <Avatar name={w.alumniName} size={42} />
                  <div className="mini-text">
                    <strong>{w.title}</strong>
                    <span className="muted small">{w.alumniName} · {fmtDate(w.date)} · {fmtHours(Number(w.hours))} h</span>
                  </div>
                  <span className="badge badge-pending">Pending</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <CardHead title="Most active alumni (hours)" to="/hod/monitoring" linkText="Full monitoring" />
          {top.length === 0 ? (
            <p className="muted">No mentoring hours have been recorded yet.</p>
          ) : (
            <BarChart data={top.map((r) => ({ label: r.a.name.split(" ")[0], value: Math.round(r.s.totalHours * 10) / 10 }))} />
          )}
        </div>

        <div className="card">
          <CardHead title="Upcoming approved workshops" to="/hod/workshops" />
          {workshops.filter((w) => w.status === "approved" && !isConducted(w)).length === 0 ? (
            <p className="muted">No upcoming workshops.</p>
          ) : (
            <div className="mini-list">
              {workshops
                .filter((w) => w.status === "approved" && !isConducted(w))
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 5)
                .map((w) => (
                  <div key={w.id} className="mini-row">
                    <Avatar name={w.alumniName} size={42} />
                    <div className="mini-text">
                      <strong>{w.title}</strong>
                      <span className="muted small">{w.alumniName} · {fmtDate(w.date)} · {w.mode}</span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
