import CountUp from "./CountUp";

export default function StatCard({ icon: Icon, label, value, tone = "indigo", delay = 0 }) {
  return (
    <div className={`card stat-card tone-${tone}`} style={{ animationDelay: `${delay}s` }}>
      <div className="stat-icon"><Icon size={22} /></div>
      <div>
        <div className="stat-num"><CountUp value={value} /></div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}