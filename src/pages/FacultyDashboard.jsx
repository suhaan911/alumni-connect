import { Link } from "react-router-dom";
import { ArrowRight, Award, CalendarCheck, Mail, Users } from "lucide-react";
import Avatar from "../components/Avatar";
import BarChart from "../components/BarChart";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { Skeleton, StatSkeletons, useFakeLoad } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { daysLeft, fmtDate } from "../data/constants";
import { CLASSES, classifyAlumni, guestStatus } from "../data/faculty";

function CardHead({ title, to, linkText = "View all" }) {
  return (
    <div className="card-head">
      <h3>{title}</h3>
      {to && <Link to={to} className="link-more">{linkText} <ArrowRight size={14} /></Link>}
    </div>
  );
}

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { alumni, invitations } = useData();
  const loading = useFakeLoad(450);

  const verified = alumni
    .filter((a) => a.verified)
    .map((a) => ({ ...a, cls: classifyAlumni(a), guest: guestStatus(a) }));
  const open = verified.filter((a) => a.guest === "available");
  const mine = invitations
    .filter((v) => v.facultyId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const confirmed = mine.filter((v) => v.status === "accepted");
  const upcoming = confirmed
    .filter((v) => daysLeft(v.eventDate) >= 0)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

  const classData = Object.entries(CLASSES).map(([k, c]) => ({
    label: c.short, value: verified.filter((a) => a.cls === k).length, color: c.color,
  }));
  const availData = [
    { label: "Open", value: verified.filter((a) => a.guest === "available").length, color: "#16a34a" },
    { label: "Limited", value: verified.filter((a) => a.guest === "limited").length, color: "#f59e0b" },
    { label: "Unavailable", value: verified.filter((a) => a.guest === "unavailable").length, color: "#dc2626" },
  ];

  return (
    <div>
      <h1 className="page-title">Faculty Dashboard</h1>
      <p className="page-sub">Find alumni for your events and track your guest invitations.</p>

      {loading ? (
        <>
          <StatSkeletons />
          <div className="dash-grid">
            <div className="card"><Skeleton height={220} /></div>
            <div className="card"><Skeleton height={220} /></div>
          </div>
        </>
      ) : (
        <>
          <div className="stat-grid">
            <StatCard icon={Users} label="Verified Alumni" value={verified.length} delay={0.05} />
            <StatCard icon={Award} label="Open to Invitations" value={open.length} tone="green" delay={0.12} />
            <StatCard icon={Mail} label="Invitations Sent" value={mine.length} tone="amber" delay={0.19} />
            <StatCard icon={CalendarCheck} label="Confirmed Guests" value={confirmed.length} tone="sky" delay={0.26} />
          </div>

          <div className="dash-grid">
            <div className="card">
              <CardHead title="Alumni by classification" />
              <BarChart data={classData} />
            </div>
            <div className="card">
              <CardHead title="Guest availability" />
              <BarChart data={availData} />
            </div>

            <div className="card">
              <CardHead title="Available now" to="/guest-finder" linkText="Find guests" />
              {open.length === 0 ? (
                <p className="muted">No alumni are open to invitations right now.</p>
              ) : (
                <div className="mini-list">
                  {[...open].sort((a, b) => b.experience - a.experience).slice(0, 5).map((a) => (
                    <Link key={a.id} to="/guest-finder" className="mini-row">
                      <Avatar name={a.name} size={42} />
                      <div className="mini-text">
                        <strong>{a.name}</strong>
                        <span className="muted small">{a.role} · {a.company}</span>
                      </div>
                      <span className={`type-badge type-${CLASSES[a.cls].tone}`}>{CLASSES[a.cls].short}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <CardHead title="Upcoming confirmed guests" to="/invitations" />
              {upcoming.length === 0 ? (
                <p className="muted">No confirmed guests yet.</p>
              ) : (
                <div className="mini-list">
                  {upcoming.slice(0, 4).map((v) => {
                    const a = alumni.find((x) => x.id === v.alumniId);
                    return (
                      <div key={v.id} className="mini-row">
                        <Avatar name={a?.name || "Alumnus"} size={42} />
                        <div className="mini-text">
                          <strong>{a?.name || "Alumnus"} · {v.role}</strong>
                          <span className="muted small">{v.eventName} · {fmtDate(v.eventDate)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card" style={{ gridColumn: "1 / -1" }}>
              <CardHead title="Recent invitations" to="/invitations" />
              {mine.length === 0 ? (
                <p className="muted">You have not invited anyone yet.</p>
              ) : (
                <div className="mini-list">
                  {mine.slice(0, 4).map((v) => {
                    const a = alumni.find((x) => x.id === v.alumniId);
                    return (
                      <div key={v.id} className="mini-row">
                        <Avatar name={a?.name || "Alumnus"} size={42} />
                        <div className="mini-text">
                          <strong>{a?.name || "Alumnus"}</strong>
                          <span className="muted small">{v.eventName} · {fmtDate(v.eventDate)}</span>
                        </div>
                        <StatusBadge status={v.status} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}