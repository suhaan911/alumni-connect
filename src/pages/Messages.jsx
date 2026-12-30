import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, FileText, ImagePlus, MessageSquare, Paperclip, Send, X } from "lucide-react";
import Avatar from "../components/Avatar";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { resizeImage } from "../data/profile";

// false = real chat only. true = the other person "replies" automatically (demo only).
const SIMULATE_REPLIES = false;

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

const MAX_FILE = 2 * 1024 * 1024; // 2 MB: files are kept in browser storage until the database exists
const FILE_TYPES = /\.(pdf|docx?|pptx?|xlsx?|csv|txt|zip)$/i;
const fmtSize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
const readFile = (f) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = no;
  r.readAsDataURL(f);
});

const fmtTime = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function Messages() {
  const { user } = useAuth();
  const { requests, alumni, students, messages, sendMessage } = useData();
  const [params, setParams] = useSearchParams();
  const { toast } = useToast();
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState("");
  const [attach, setAttach] = useState(null);
  const [zoom, setZoom] = useState("");
  const docRef = useRef(null);
  const fileRef = useRef(null);
  const bodyRef = useRef(null);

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
    // scroll only the message area, never the whole chat box or page
    const box = bodyRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [active?.msgs.length, activeId]);

  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Please choose an image file (JPG, PNG, WebP)");
    if (file.size > 15 * 1024 * 1024) return toast("That image is too large. Please choose one under 15 MB");
    try {
      setPhoto(await resizeImage(file, { max: 900, quality: 0.75 }));
    } catch {
      toast("Could not read that image");
    }
  };

  const pickFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!FILE_TYPES.test(f.name)) return toast("Allowed files: PDF, Word, PowerPoint, Excel, CSV, TXT, ZIP");
    if (f.size > MAX_FILE) return toast("That file is too large. The limit is 2 MB");
    try {
      setAttach({ name: f.name, size: f.size, data: await readFile(f) });
    } catch {
      toast("Could not read that file");
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    const t = text.trim();
    if ((!t && !photo && !attach) || !active || active.req.status !== "accepted") return;
    const reqId = active.req.id;
    sendMessage(reqId, user.id, t, photo, attach);
    setText("");
    setPhoto("");
    setAttach(null);

    if (!SIMULATE_REPLIES) return;
    // Demo only: the other person "replies" after 2 seconds.
    const pool = isStudent ? REPLIES_FROM_ALUMNI : REPLIES_FROM_STUDENT;
    const otherId = isStudent ? active.req.alumniId : active.req.studentId;
    setTimeout(() => sendMessage(reqId, otherId, pool[Math.floor(Math.random() * pool.length)]), 2000);
  };

  return (
    <div>
      <h1 className="page-title">Messages</h1>
      <p className="page-sub">Chat is available only for accepted mentorship requests. You can send text, photos and files (PDF, Word, PowerPoint, Excel, up to 2 MB).</p>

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
                <span className="muted small">{c.last ? (c.last.text || (c.last.image ? "Photo" : c.last.file ? "File: " + c.last.file.name : "")) : c.req.topic}</span>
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

              <div className="chat-body" ref={bodyRef}>
                {active.msgs.length === 0 && <p className="muted" style={{ textAlign: "center" }}>Say hello 👋</p>}
                {active.msgs.map((m) => (
                  <div key={m.id} className={"bubble " + (m.senderId === user.id ? "me" : "them")}>
                    {m.image && (
                      <button type="button" className="bubble-img" onClick={() => setZoom(m.image)} aria-label="Open photo">
                        <img src={m.image} alt="Shared in chat" />
                      </button>
                    )}
                    {m.file && (
                      <a className="bubble-file" href={m.file.data} download={m.file.name}>
                        <FileText size={22} />
                        <span><strong>{m.file.name}</strong><small>{fmtSize(m.file.size)} - tap to download</small></span>
                      </a>
                    )}
                    {m.text && <p>{m.text}</p>}
                    <span>{fmtTime(m.time)}</span>
                  </div>
                ))}
              </div>

              {active.req.status === "accepted" ? (
                <form className="chat-input" onSubmit={handleSend}>
                  {attach && (
                    <div className="chat-preview chat-preview-file">
                      <FileText size={22} />
                      <span><strong>{attach.name}</strong><small>{fmtSize(attach.size)}</small></span>
                      <button type="button" className="icon-btn" onClick={() => setAttach(null)} aria-label="Remove file"><X size={16} /></button>
                    </div>
                  )}
                  {photo && !attach && (
                    <div className="chat-preview">
                      <img src={photo} alt="Photo to send" />
                      <button type="button" className="icon-btn" onClick={() => setPhoto("")} aria-label="Remove photo"><X size={16} /></button>
                    </div>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
                  <input ref={docRef} type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.zip" hidden onChange={pickFile} />
                  <button type="button" className="btn btn-outline" aria-label="Attach file" onClick={() => docRef.current?.click()}>
                    <Paperclip size={18} />
                  </button>
                  <button type="button" className="btn btn-outline" aria-label="Attach photo" onClick={() => fileRef.current?.click()}>
                    <ImagePlus size={18} />
                  </button>
                  <input value={text} onChange={(e) => setText(e.target.value)} placeholder={photo || attach ? "Add a caption..." : "Type a message..."} />
                  <button className="btn btn-primary" aria-label="Send"><Send size={18} /></button>
                </form>
              ) : (
                <p className="chat-readonly muted">This mentorship is completed. The chat is read-only.</p>
              )}
            </>
          )}
        </section>
      </div>
      {zoom && (
        <div className="chat-zoom" onClick={() => setZoom("")} role="dialog" aria-label="Photo">
          <img src={zoom} alt="Shared in chat" />
          <button type="button" className="icon-btn" aria-label="Close"><X size={22} /></button>
        </div>
      )}
    </div>
  );
}