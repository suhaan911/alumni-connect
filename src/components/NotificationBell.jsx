import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { hasIncompleteAlumniProfile } from "../services/graduation";

export default function NotificationBell() {
  const { user, users } = useAuth();
  const { requests, alumni, students, invitations, workshops } = useData();
  const navigate = useNavigate();
  const ref = useRef(null);
  const storeKey = `ac_seen_${user.id}`;

  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState([]);
  const [seen, setSeen] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storeKey) || "[]"); } catch { return []; }
  });

  const items = useMemo(() => {
    let list = [];
    if (user.role === "student") {
      const verbs = { accepted: "accepted your request", declined: "declined your request", completed: "marked your mentorship as completed" };
      list = requests
        .filter((r) => r.studentId === user.id && r.status !== "pending")
        .sort((a, b) => b.id - a.id)
        .map((r) => ({
          key: `req-${r.id}-${r.status}`,
          text: `${alumni.find((a) => a.id === r.alumniId)?.name || "An alumnus"} ${verbs[r.status]}`,
          sub: r.topic,
          to: r.status === "accepted" ? `/messages?req=${r.id}` : "/my-requests",
        }));
    } else if (user.role === "alumni") {
      const me = alumni.find((a) => a.id === user.id);
      const gradItem = me?.convertedFromStudent && hasIncompleteAlumniProfile(me)
        ? [{
            key: `grad-${user.id}`,
            text: "Welcome, Alumni! Complete your profile",
            sub: "Add your company, role, and mentoring availability",
            to: "/profile/edit",
          }]
        : [];
      const reqItems = requests
        .filter((r) => r.alumniId === user.id && r.status === "pending")
        .sort((a, b) => b.id - a.id)
        .map((r) => ({
          key: `req-${r.id}-pending`,
          text: `${(students.find((s) => s.id === r.studentId) || alumni.find((a) => a.id === r.studentId))?.name || "A student"} sent you a request`,
          sub: r.topic,
          to: "/incoming-requests",
        }));
      const invItems = invitations
        .filter((v) => v.alumniId === user.id && v.status === "pending")
        .sort((a, b) => b.id - a.id)
        .map((v) => ({
          key: `inv-${v.id}-pending`,
          text: `${v.facultyName} invited you as ${v.role}`,
          sub: v.eventName,
          to: "/guest-invitations",
        }));
      list = [...gradItem, ...invItems, ...reqItems];
    } else if (user.role === "faculty") {
      list = invitations
        .filter((v) => v.facultyId === user.id && v.status !== "pending")
        .sort((a, b) => b.id - a.id)
        .map((v) => ({
          key: `inv-${v.id}-${v.status}`,
          text: `${alumni.find((a) => a.id === v.alumniId)?.name || "An alumnus"} ${v.status === "accepted" ? "accepted" : "declined"} your invitation`,
          sub: v.eventName,
          to: "/invitations",
        }));
    } else if (user.role === "hod") {
      const pendingAlumni = users
        .filter((u) => u.role === "alumni" && u.status === "verified" && u.hodStatus === "pending")
        .map((u) => ({ key: `ver-${u.id}`, text: `${u.name} is waiting for your approval`, sub: u.company || "Alumni account", to: "/hod/alumni" }));
      const pendingWs = workshops
        .filter((w) => w.status === "pending")
        .map((w) => ({ key: `ws-${w.id}`, text: `${w.alumniName} proposed a workshop`, sub: w.title, to: "/hod/workshops" }));
      list = [...pendingWs, ...pendingAlumni];
    } else {
      list = users
        .filter((u) => u.role === "alumni" && u.status === "pending")
        .map((u) => ({ key: `ver-${u.id}`, text: `${u.name} is waiting for verification`, sub: u.company || "Alumni account", to: "/verification" }));
    }
    return list.slice(0, 6);
  }, [user, users, requests, alumni, students, invitations, workshops]);

  const unseen = items.filter((i) => !seen.includes(i.key)).length;

  const toggle = () => {
    if (!open) {
      setFresh(items.filter((i) => !seen.includes(i.key)).map((i) => i.key));
      const all = [...new Set([...seen, ...items.map((i) => i.key)])];
      setSeen(all);
      localStorage.setItem(storeKey, JSON.stringify(all));
    }
    setOpen((o) => !o);
  };

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="bell-wrap" ref={ref}>
      <button className="icon-btn" onClick={toggle} aria-label="Notifications">
        <Bell size={19} />
        {unseen > 0 && <span className="bell-badge">{unseen}</span>}
      </button>
      {open && (
        <div className="notif-panel">
          <div className="notif-head">Notifications</div>
          {items.length === 0 ? (
            <div className="notif-empty">You're all caught up 🎉</div>
          ) : (
            items.map((i) => (
              <button
                key={i.key}
                className={"notif-item" + (fresh.includes(i.key) ? " fresh" : "")}
                onClick={() => { setOpen(false); navigate(i.to); }}
              >
                <strong>{i.text}</strong>
                <small>{i.sub}</small>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}