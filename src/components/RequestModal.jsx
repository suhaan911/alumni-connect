import { useState } from "react";
import Modal from "./Modal";
import Avatar from "./Avatar";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";

export default function RequestModal({ alumnus, onClose }) {
  const { user } = useAuth();
  const { sendRequest } = useData();
  const { toast } = useToast();
  const [topic, setTopic] = useState(alumnus.topics?.[0] || "");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!topic.trim() || purpose.trim().length < 10) {
      return setError("Please enter a topic and a purpose (at least 10 characters).");
    }
    const res = sendRequest({ studentId: user.id, alumniId: alumnus.id, topic: topic.trim(), purpose: purpose.trim() });
    if (!res.ok) return setError(res.error);
    toast(`Request sent to ${alumnus.name}`);
    onClose();
  };

  return (
    <Modal title="Request Mentorship" onClose={onClose}>
      <div className="modal-person">
        <Avatar name={alumnus.name} size={44} />
        <div><strong>{alumnus.name}</strong><p className="muted small">{alumnus.role} · {alumnus.company}</p></div>
      </div>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Topic</label>
          <input list="topic-options" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Internship preparation" />
          <datalist id="topic-options">
            {(alumnus.topics || []).map((t) => <option key={t} value={t} />)}
          </datalist>
        </div>
        <div className="field">
          <label>Purpose</label>
          <textarea rows={4} value={purpose} onChange={(e) => setPurpose(e.target.value)}
            placeholder="Briefly explain what guidance you need..." />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">Send Request</button>
        </div>
      </form>
    </Modal>
  );
}