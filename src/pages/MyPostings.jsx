import { useState } from "react";
import { Pencil, PlusSquare, Trash2 } from "lucide-react";
import OpportunityCard from "../components/OpportunityCard";
import OpportunityModal from "../components/OpportunityModal";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";

export default function MyPostings() {
  const { user } = useAuth();
  const { opportunities, alumni, addOpportunity, updateOpportunity, deleteOpportunity } = useData();
  const { toast } = useToast();
  const [editing, setEditing] = useState(null);   // null | "new" | an opportunity
  const [deleting, setDeleting] = useState(null);

  const profile = alumni.find((a) => a.id === user.id);
  const mine = opportunities
    .filter((o) => o.postedBy === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);

  const save = (data) => {
    if (editing === "new") {
      addOpportunity({ ...data, postedBy: user.id, postedByName: user.name });
      toast("Opportunity posted");
    } else {
      updateOpportunity({ ...editing, ...data });
      toast("Posting updated");
    }
    setEditing(null);
  };

  const remove = () => {
    deleteOpportunity(deleting.id);
    toast("Posting deleted");
    setDeleting(null);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">My Postings</h1>
          <p className="page-sub">Share internships, jobs, referrals and events with students.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>
          <PlusSquare size={17} /> New Posting
        </button>
      </div>

      {mine.length === 0 ? (
        <EmptyState icon={PlusSquare} title="You have not posted anything yet" text="Create your first posting and every student will see it.">
          <button className="btn btn-primary" onClick={() => setEditing("new")}>Create posting</button>
        </EmptyState>
      ) : (
        <div className="grid-cards">
          {mine.map((o, i) => (
            <OpportunityCard
              key={o.id} opp={o} index={i}
              actions={
                <>
                  <button className="btn btn-outline btn-sm" onClick={() => setEditing(o)}><Pencil size={14} /> Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleting(o)}><Trash2 size={14} /></button>
                </>
              }
            />
          ))}
        </div>
      )}

      {editing && (
        <OpportunityModal
          opp={editing === "new" ? null : editing}
          defaultCompany={profile?.company || ""}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmModal
          title="Delete posting?"
          message={`“${deleting.title}” will be removed for all students.`}
          confirmLabel="Delete" danger
          onConfirm={remove} onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}