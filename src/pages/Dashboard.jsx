import { Link } from "react-router-dom";
import {
  ArrowRight, Briefcase, CheckCircle2, FileText, GraduationCap,
  Inbox, Send, ShieldCheck, Sparkles, Star, Users,
} from "lucide-react";
import Avatar from "../components/Avatar";
import BarChart from "../components/BarChart";
import MatchRing from "../components/MatchRing";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { Skeleton, StatSkeletons, useFakeLoad } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { rankAlumni } from "../services/matching";
import { hasIncompleteAlumniProfile } from "../services/graduation";
import { OPP_TYPES, daysLeft, fmtDate } from "../data/constants";

const subtitles = {
  student: "Track your mentorship requests and discover new alumni.",
  alumni: "See incoming requests and your mentoring activity.",
  admin: "Overview of users and mentoring activity.",
};

const byNewest = (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id;
const STATUS_COLORS = { Pending: "#f59e0b", Accepted: "#16a34a", Declined: "#dc2626", Completed: "#6366f1" };

const statusChart = (list) =>
  ["pending", "accepted", "declined", "completed"].map((s) => ({
    label: s[0].toUpperCase() + s.slice(1),
    value: list.filter((r) => r.status === s).length,
    color: STATUS_COLORS[s[0].toUpperCase() + s.slice(1)],
  }));

function CardHead({ title, to, linkText = "View all" }) {
  return (
    <div className="card-head">
      <h3>{title}</h3>
      {to && <Link to={to} className="link-more">{linkText} <ArrowRight size={14} /></Link>}
    </div>
  );
}

/* ---------------- Student ---------------- */
function StudentDashboard() {
  const { user } = useAuth();
  const { alumni, students, requests, opportunities } = useData();
  const me = students.find((s) => s.id === user.id);
  const mine = requests.filter((r) => r.studentId === user.id).sort(byNewest);
  const count = (s) => mine.filter((r) => r.status === s).length;
  const ranked = me ? rankAlumni(me, alumni.filter((a) => a.verified)) : [];
  const openOpps = opportunities.filter((o) => daysLeft(o.deadline) >= 0).sort(byNewest);

  return (
    <>
      {!me && (
        <div className="banner">
          <div>
            <strong>Complete your profile</strong>
            <p className="muted small">Add your skills and interests to get personalised alumni matches.</p>
          </div>
          <Link to="/profile" className="btn btn-primary btn-sm">Go to profile</Link>
        </div>
      )}

      <div className="stat-grid">
        <StatCard icon={Send} label="Requests Sent" value={mine.length} delay={0.05} />
        <StatCard icon={CheckCircle2} label="Accepted" value={count("accepted")} tone="green" delay={0.12} />
        <StatCard icon={Sparkles} label="Suggested Alumni" value={ranked.filter((r) => r.score >= 50).length} tone="amber" delay={0.19} />
        <StatCard icon={Briefcase} label="Open Opportunities" value={openOpps.length} tone="sky" delay={0.26} />
      </div>

      <div className="dash-grid">
        <div className="card">
          <CardHead title="Top matches" to="/recommendations" />
          {ranked.length === 0 ? (
            <p className="muted">Complete your profile to see matches.</p>
          ) : (
            <div className="mini-list">
              {ranked.slice(0, 3).map((r) => (
                <Link key={r.alumnus.id} to={`/alumni/${r.alumnus.id}`} className="mini-row">
                  <Avatar name={r.alumnus.name} size={42} />
                  <div className="mini-text">
                    <strong>{r.alumnus.name}</strong>
                    <span className="muted small">{r.alumnus.role} · {r.alumnus.company}</span>
                  </div>
                  <MatchRing value={r.score} size={50} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <CardHead title="Recent requests" to="/my-requests" />
          {mine.length === 0 ? (
            <p className="muted">You have not sent any requests yet.</p>
          ) : (
            <div className="mini-list">
              {mine.slice(0, 4).map((r) => {
                const a = alumni.find((x) => x.id === r.alumniId);
                return (
                  <div key={r.id} className="mini-row">
                    <Avatar name={a?.name || "Alumnus"} size={42} />
                    <div className="mini-text">
                      <strong>{a?.name || "Alumnus"}</strong>
                      <span className="muted small">{r.topic}</span>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card" style={{ gridColumn: "1 / -1" }}>
          <CardHead title="Latest opportunities" to="/opportunities" />
          <div className="mini-list">
            {openOpps.slice(0, 3).map((o) => (
              <Link key={o.id} to="/opportunities" className="mini-row">
                <span className={`type-badge type-${o.type}`}>{OPP_TYPES[o.type]}</span>
                <div className="mini-text">
                  <strong>{o.title}</strong>
                  <span className="muted small">{o.company} · Apply by {fmtDate(o.deadline)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------- Alumni ---------------- */
function AlumniDashboard() {
  const { user } = useAuth();
  const { alumni, requests, students, opportunities } = useData();
  const me = alumni.find((a) => a.id === user.id);
  const mine = requests.filter((r) => r.alumniId === user.id).sort(byNewest);
  const count = (s) => mine.filter((r) => r.status === s).length;
  const posts = opportunities.filter((o) => o.postedBy === user.id).length;
  const pending = mine.filter((r) => r.status === "pending");
  const ratings = mine.filter((r) => r.feedback).map((r) => r.feedback.rating);
  const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : null;

  return (
    <>
      {me?.convertedFromStudent && hasIncompleteAlumniProfile(me) && (
        <div className="banner">
          <div>
            <strong>Congratulations on graduating!</strong>
            <p className="muted small">Your account has been converted to a verified Alumni account. Add your current company, role, and industry to help students find you.</p>
          </div>
          <Link to="/profile/edit" className="btn btn-primary btn-sm">Complete alumni profile</Link>
        </div>
      )}

      <div className="stat-grid">
        <StatCard icon={Inbox} label="Pending Requests" value={count("pending")} tone="amber" delay={0.05} />
        <StatCard icon={Users} label="Active Mentees" value={count("accepted")} tone="green" delay={0.12} />
        <StatCard icon={CheckCircle2} label="Completed Sessions" value={count("completed")} delay={0.19} />
        <StatCard icon={FileText} label="Posts Shared" value={posts} tone="sky" delay={0.26} />
      </div>

      <div className="dash-grid">
        <div className="card">
          <CardHead title="Incoming requests" to="/incoming-requests" linkText="Review all" />
          {pending.length === 0 ? (
            <p className="muted">No pending requests right now.</p>
          ) : (
            <div className="mini-list">
              {pending.slice(0, 3).map((r) => {
                const s = students.find((x) => x.id === r.studentId) || alumni.find((x) => x.id === r.studentId);
                return (
                  <Link key={r.id} to="/incoming-requests" className="mini-row">
                    <Avatar name={s?.name || "Student"} size={42} />
                    <div className="mini-text">
                      <strong>{s?.name || "Student"}</strong>
                      <span className="muted small">{r.topic}</span>
                    </div>
                    <StatusBadge status={r.status} />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <CardHead title="Mentoring activity" />
          <BarChart data={statusChart(mine)} />
        </div>

        <div className="card" style={{ gridColumn: "1 / -1" }}>
          <CardHead title="Student feedback" />
          {avg ? (
            <div className="rating-row">
              <span className="rating-num">{avg}</span>
              <div>
                <span className="stars-static">{"★".repeat(Math.round(avg))}{"☆".repeat(5 - Math.round(avg))}</span>
                <p className="muted small">Average from {ratings.length} review{ratings.length === 1 ? "" : "s"}</p>
              </div>
            </div>
          ) : (
            <p className="muted">No feedback yet. Ratings appear after students review completed mentorships.</p>
          )}
        </div>
      </div>
    </>
  );
}

/* ---------------- Admin ---------------- */
const MONTHLY_SAMPLE = [
  { label: "May", value: 14 }, { label: "Jun", value: 22 }, { label: "Jul", value: 18 },
  { label: "Aug", value: 31 }, { label: "Sep", value: 27 }, { label: "Oct", value: 35 },
];

function AdminDashboard() {
  const { users } = useAuth();
  const { alumni, students, requests, opportunities } = useData();

  const studentCount = new Set([...students.map((s) => s.id), ...users.filter((u) => u.role === "student").map((u) => u.id)]).size;
  const verifiedCount = new Set([
    ...alumni.filter((a) => a.verified).map((a) => a.id),
    ...users.filter((u) => u.role === "alumni" && u.status === "verified").map((u) => u.id),
  ]).size;
  const pendingUsers = users.filter((u) => u.role === "alumni" && u.status === "pending");
  const completed = requests.filter((r) => r.status === "completed").length;

  return (
    <>
      <div className="stat-grid">
        <StatCard icon={GraduationCap} label="Total Students" value={studentCount} delay={0.05} />
        <StatCard icon={ShieldCheck} label="Verified Alumni" value={verifiedCount} tone="green" delay={0.12} />
        <StatCard icon={Inbox} label="Pending Verifications" value={pendingUsers.length} tone="amber" delay={0.19} />
        <StatCard icon={CheckCircle2} label="Mentorships Completed" value={completed} tone="sky" delay={0.26} />
      </div>

      <div className="dash-grid">
        <div className="card">
          <CardHead title="Mentorship requests by status" />
          <BarChart data={statusChart(requests)} />
        </div>

        <div className="card">
          <CardHead title="New users per month (sample data)" />
          <BarChart data={MONTHLY_SAMPLE} />
        </div>

        <div className="card">
          <CardHead title="Waiting for verification" to="/verification" linkText="Open queue" />
          {pendingUsers.length === 0 ? (
            <p className="muted">No alumni are waiting. Great job!</p>
          ) : (
            <div className="mini-list">
              {pendingUsers.slice(0, 4).map((u) => (
                <Link key={u.id} to="/verification" className="mini-row">
                  <Avatar name={u.name} size={42} />
                  <div className="mini-text">
                    <strong>{u.name}</strong>
                    <span className="muted small">{u.company || "Alumni account"}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <CardHead title="Platform summary" to="/moderation" linkText="Moderate" />
          <ul className="info-list">
            <li><span>Total mentorship requests</span><strong>{requests.length}</strong></li>
            <li><span>Postings shared</span><strong>{opportunities.length}</strong></li>
            <li><span>Open postings</span><strong>{opportunities.filter((o) => daysLeft(o.deadline) >= 0).length}</strong></li>
            <li><span>Reviews submitted</span><strong>{requests.filter((r) => r.feedback).length}</strong></li>
          </ul>
        </div>
      </div>
    </>
  );
}

/* ---------------- Page ---------------- */
export default function Dashboard() {
  const { user } = useAuth();
  const loading = useFakeLoad(450);

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-sub">{subtitles[user.role]}</p>

      {loading ? (
        <>
          <StatSkeletons />
          <div className="dash-grid">
            <div className="card"><Skeleton height={220} /></div>
            <div className="card"><Skeleton height={220} /></div>
          </div>
        </>
      ) : user.role === "student" ? (
        <StudentDashboard />
      ) : user.role === "alumni" ? (
        <AlumniDashboard />
      ) : (
        <AdminDashboard />
      )}
    </div>
  );
}