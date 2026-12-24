import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import Avatar from "../components/Avatar";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";

const REPLIES_FROM_ALUMNI = [
  "Thanks for reaching out! That's a great question.",
  "I'd suggest starting with the fundamentals and building two or three solid projects.",
  "Happy to help. Could you share your resume so I can give specific feedback?",
  "Sure, let's discuss this further. I'm free this weekend.",
];
const REPLIES_FROM_STUDENT = [
  "Thank you so much for the guidance!",
  "That makes sense. I'll start working on it this week.",
  "Could you suggest some resources to get started?",
];

const fmtTime = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function Messages() {
  const { user } = useAuth();
  const { requests, alumni, students, messages, sendMessage } = useData();
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState("");
  const endRef = useRef(null);

  const isStudent = user.role === "student";
  const mine = requests.filter(
    (r) => (isStudent ? r.studentId === user.id : r.alumniId === user.id) &&
           (r.status === "accepted" || r.status === "completed")
  );

  const convos = mine.map((r) => {
    const other = isStudent
      ? alumni.find((a) => a.id === r.alumniId)
      : students.find((s) => s.id === r.studentId) || alumni.find((a) => a.id === r.studentId);
    const msgs = messages.filter((m) => m.requestId === r.id).sort((a, b) => a.time.localeCompare(b.time));
    return { req: r, name: other?.name || (isStudent ? "Alumnus" : "Student"), msgs, last: msgs[msgs.length - 1] };
  });

  const activeId = Number(params.get("req"));
  const active = convos.find((c) => c.req.id === activeId);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [active?.msgs.length, activeId]);

  const handleSend = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || !active || active.req.status !== "accepted") return;
    const reqId = active.req.id;
    sendMessage(reqId, user.id, t);
    setText("");

    // Demo only: the other person "replies" after 2 seconds.
    const pool = isStudent ? REPLIES_FROM_ALUMNI : REPLIES_FROM_STUDENT;
    const otherId = isStudent ? active.req.alumniId : active.req.studentId;
    setTimeout(() => sendMessage(reqId, otherId, pool[Math.floor(Math.random() * pool.length)]), 2000);
  };

  return (
    <div>
      <h1 className="page-title">Messages</h1>
      <p className="page-sub">Chat is available only for accepted mentorship requests. Replies in this demo are simulated.</p>

      <div className={"card chat-layout" + (active ? " open" : "")}>
        <aside className="chat-list">
          {convos.length === 0 && (
            <p className="muted" style={{ padding: 16 }}>No conversations yet. Once a request is accepted, you can chat here.</p>
          )}
          {convos.map((c) => (
            <button key={c.req.id} className={"chat-item" + (c.req.id === activeId ? " active" : "")}
              onClick={() => setParams({ req: c.req.id })}>
              <Avatar name={c.name} size={42} />
              <div className="chat-item-text">
                <strong>{c.name}</strong>
                <span className="muted small">{c.last ? c.last.text : c.req.topic}</span>
              </div>
            </button>
          ))}
        </aside>

        <section className="chat-window">
          {!active ? (
            <div className="chat-placeholder">
              <MessageSquare size={44} />
              <p>Select a conversation to start chatting</p>
            </div>
          ) : (
            <>
              <div className="chat-head">
                <button className="chat-back icon-btn" onClick={() => setParams({})} aria-label="Back"><ArrowLeft size={18} /></button>
                <Avatar name={active.name} size={40} />
                <div style={{ flex: 1 }}>
                  <strong>{active.name}</strong>
                  <p className="muted small">{active.req.topic}</p>
                </div>
                <StatusBadge status={active.req.status} />
              </div>

              <div className="chat-body">
                {active.msgs.length === 0 && <p className="muted" style={{ textAlign: "center" }}>Say hello 👋</p>}
                {active.msgs.map((m) => (
                  <div key={m.id} className={"bubble " + (m.senderId === user.id ? "me" : "them")}>
                    <p>{m.text}</p>
                    <span>{fmtTime(m.time)}</span>
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              {active.req.status === "accepted" ? (
                <form className="chat-input" onSubmit={handleSend}>
                  <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." />
                  <button className="btn btn-primary" aria-label="Send"><Send size={18} /></button>
                </form>
              ) : (
                <p className="chat-readonly muted">This mentorship is completed. The chat is read-only.</p>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}