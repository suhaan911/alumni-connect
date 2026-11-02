import { useState } from "react";
import { Link } from "react-router-dom";
import { Sliders, Sparkles } from "lucide-react";
import AlumniCard from "../components/AlumniCard";
import RequestModal from "../components/RequestModal";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { DEFAULT_WEIGHTS, rankAlumni } from "../services/matching";

const weightLabels = {
  skills: "Skill & interest overlap",
  industry: "Industry / target role",
  experience: "Experience & branch",
  availability: "Availability",
};

export default function Recommendations() {
  const { user } = useAuth();
  const { alumni, students } = useData();
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [showSettings, setShowSettings] = useState(false);
  const [target, setTarget] = useState(null);

  const me = students.find((s) => s.id === user.id);

  if (!me) {
    return (
      <EmptyState icon={Sparkles} title="Complete your profile first" text="We need your skills and interests to recommend alumni.">
        <Link to="/profile" className="btn btn-primary">Go to My Profile</Link>
      </EmptyState>
    );
  }

  const ranked = rankAlumni(me, alumni.filter((a) => a.verified), weights);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Recommended Alumni</h1>
          <p className="page-sub">Ranked by how well each alumnus matches your profile, with the reasons shown.</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => setShowSettings((s) => !s)}>
          <Sliders size={16} /> Scoring weights
        </button>
      </div>

      {showSettings && (
        <div className="card weights">
          {Object.keys(weightLabels).map((k) => (
            <div key={k}>
              <label><span>{weightLabels[k]}</span><span>{weights[k]}</span></label>
              <input type="range" min="0" max="100" step="5" value={weights[k]}
                onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })} />
            </div>
          ))}
          <button className="btn btn-outline btn-sm" onClick={() => setWeights(DEFAULT_WEIGHTS)}>Reset</button>
        </div>
      )}

      <div className="grid-cards">
        {ranked.map((r, i) => (
          <AlumniCard key={r.alumnus.id} alumnus={r.alumnus} match={r} index={i} onRequest={setTarget} />
        ))}
      </div>

      {target && <RequestModal alumnus={target} onClose={() => setTarget(null)} />}
    </div>
  );
}