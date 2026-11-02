import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Send, Star } from "lucide-react";
import Avatar from "../components/Avatar";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";

const TABS = ["all", "pending", "accepted", "declined", "completed"];

function FeedbackModal({ request, onClose }) {
  const { submitFeedback } = useData();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!rating) return toast("Please select a star rating", "error");
    submitFeedback(request.id, rating, comment.trim());
    toast("Thanks for your feedback!");
    onClose();
  };

  return (
    <Modal title="Give Feedback" onClose={onClose}>
      <form onSubmit={submit}>
        <p className="muted" style={{ marginBottom: 10 }}>How was your mentorship on “{request.topic}”?</p>
        <div className="stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} className={n <= rating ? "star on" : "star"} onClick={() => setRating(n)} aria-label={`${n} stars`}>
              <Star size={30} fill={n <= rating ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <label>Comment (optional)</label>
          <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">Submit</button>
        </div>
      </form>
    </Modal>
  );
}

export default function MyRequests() {
  const { user } = useAuth();
  const { requests, alumni } = useData();
  const navigate = useNavigate();
  const [tab, setTab] = useState("all");
  const [feedbackFor, setFeedbackFor] = useState(null);

  const mine = requests
    .filter((r) => r.studentId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const shown = tab === "all" ? mine : mine.filter((r) => r.status === tab);
  const count = (t) => (t === "all" ? mine.length : mine.filter((r) => r.status === t).length);

  return (
    <div>
      <h1 className="page-title">My Requests</h1>
      <p className="page-sub">Track every mentorship request you have sent.</p>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)} ({count(t)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Send} title="No requests here yet" text="Find an alumnus and send your first mentorship request." />
      ) : (
        <div className="stack">
          {shown.map((r) => {
            const a = alumni.find((x) => x.id === r.alumniId);
            return (
              <div className="card req-card" key={r.id}>
                <Avatar name={a?.name || "Alumnus"} size={48} />
                <div className="req-body">
                  <div className="req-top">
                    <div>
                      <h3>{a?.name || "Alumnus"}</h3>
                      <p className="muted small">{a ? `${a.role} · ${a.company}` : ""}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  <p style={{ marginTop: 8 }}><strong>{r.topic}</strong></p>
                  <p className="muted">{r.purpose}</p>
                  <p className="muted small" style={{ marginTop: 6 }}>Sent on {fmtDate(r.createdAt)}</p>

                  {r.feedback && (
                    <div className="feedback-box">
                      <span className="stars-static">{"★".repeat(r.feedback.rating)}{"☆".repeat(5 - r.feedback.rating)}</span>
                      {r.feedback.comment && <span className="muted"> “{r.feedback.comment}”</span>}
                    </div>
                  )}

                  <div className="req-actions">
                    {r.status === "accepted" && (
                      <button className="btn btn-primary btn-sm" onClick={() => navigate(`/messages?req=${r.id}`)}>
                        <MessageSquare size={15} /> Open chat
                      </button>
                    )}
                    {r.status === "completed" && !r.feedback && (
                      <button className="btn btn-outline btn-sm" onClick={() => setFeedbackFor(r)}>
                        <Star size={15} /> Give feedback
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {feedbackFor && <FeedbackModal request={feedbackFor} onClose={() => setFeedbackFor(null)} />}
    </div>
  );
}