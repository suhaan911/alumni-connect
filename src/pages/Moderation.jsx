import { useState } from "react";
import { FileWarning, Search, Trash2 } from "lucide-react";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { OPP_TYPES, daysLeft, fmtDate } from "../data/constants";

export default function Moderation() {
  const { opportunities, deleteOpportunity } = useData();
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [removing, setRemoving] = useState(null);

  const text = q.trim().toLowerCase();
  const list = opportunities
    .filter((o) => !type || o.type === type)
    .filter((o) => !text || [o.title, o.company, o.postedByName].join(" ").toLowerCase().includes(text))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);

  const remove = () => {
    deleteOpportunity(removing.id);
    toast("Posting removed");
    setRemoving(null);
  };

  return (
    <div>
      <h1 className="page-title">Content Moderation</h1>
      <p className="page-sub">Review all postings and remove anything inappropriate or outdated.</p>

      <div className="opp-filters">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search title, company or poster..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="filter-select" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          {Object.entries(OPP_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={FileWarning} title="No postings found" text="Nothing matches your search." />
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Posting</th><th>Type</th><th>Posted by</th><th>Deadline</th><th>Action</th></tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.title}</strong><p className="muted small">{o.company}</p></td>
                  <td><span className={`type-badge type-${o.type}`}>{OPP_TYPES[o.type]}</span></td>
                  <td>{o.postedByName}</td>
                  <td>
                    {fmtDate(o.deadline)}
                    {daysLeft(o.deadline) < 0 && <span className="muted small"> · Closed</span>}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => setRemoving(o)}>
                      <Trash2 size={14} /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {removing && (
        <ConfirmModal
          title="Remove this posting?"
          message={`“${removing.title}” by ${removing.postedByName} will be deleted permanently.`}
          confirmLabel="Remove" danger
          onConfirm={remove} onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}