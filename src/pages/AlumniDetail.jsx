import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Send, UserX } from "lucide-react";
import EmptyState from "../components/EmptyState";
import MatchRing from "../components/MatchRing";
import ProfileView from "../components/ProfileView";
import RequestModal from "../components/RequestModal";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { computeMatch } from "../services/matching";

export default function AlumniDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { alumni, students, requests } = useData();
  const [open, setOpen] = useState(false);

  const a = alumni.find((x) => String(x.id) === id && x.verified);
  if (!a) return <EmptyState icon={UserX} title="Alumnus not found" text="This profile does not exist." />;

  const me = students.find((s) => s.id === user.id);
  const match = me ? computeMatch(me, a) : null;
  const existing = requests.find(
    (r) => r.studentId === user.id && r.alumniId === a.id && (r.status === "pending" || r.status === "accepted")
  );

  const actions = existing ? (
    <div className="req-status">
      <span className="muted small">Your request</span> <StatusBadge status={existing.status} />
    </div>
  ) : (
    <button className="btn btn-primary btn-sm" disabled={a.availability === "unavailable"} onClick={() => setOpen(true)}>
      <Send size={15} /> Request Mentorship
    </button>
  );

  const topExtra = match && (
    <div className="card match-strip">
      <MatchRing value={match.score} size={64} />
      <div>
        <strong>Match with you</strong>
        <div className="chips" style={{ margin: "6px 0 0" }}>
          {match.reasons.map((r) => <span className="chip chip-green" key={r}>{r}</span>)}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={18} /> Back</button>
      <ProfileView person={a} kind="alumni" actions={actions} topExtra={topExtra} />
      {open && <RequestModal alumnus={a} onClose={() => setOpen(false)} />}
    </div>
  );
}
