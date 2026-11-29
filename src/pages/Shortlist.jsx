import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Eye, Send, Trash2 } from "lucide-react";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import InviteModal from "../components/InviteModal";
import AlumniProfileModal from "../components/AlumniProfileModal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { fmtDate } from "../data/constants";
import { CLASSES, GUEST_LABELS, classifyAlumni, guestStatus } from "../data/faculty";

const ORDER = { available: 0, limited: 1, unavailable: 2 };

function NoteField({ entry, onSave }) {
  const [text, setText] = useState(entry.note || "");
  return (
    <input
      className="note-input"
      value={text}
      maxLength={120}
      placeholder="Add a note, e.g. good fit for the AI talk"
      onChange={(e) => setText(e.target.value)}
      onBlur={() => { if (text.trim() !== (entry.note || "")) onSave(text.trim()); }}
    />
  );
}

export default function Shortlist() {
  const { user } = useAuth();
  const { alumni, shortlist, invitations, toggleShortlist, setShortlistNote } = useData();
  const { toast } = useToast();
  const [viewing, setViewing] = useState(null);
  const [inviting, setInviting] = useState(null);

  const rows = shortlist
    .filter((s) => s.facultyId === user.id)
    .map((s) => {
      const a = alumni.find((x) => x.id === s.alumniId);
      return a ? { entry: s, a: { ...a, cls: classifyAlumni(a), guest: guestStatus(a) } } : null;
    })
    .filter(Boolean)
    .sort((x, y) => ORDER[x.a.guest] - ORDER[y.a.guest] || y.entry.addedAt.localeCompare(x.entry.addedAt));

  const inviteable = rows.filter((r) => r.a.guest !== "unavailable").map((r) => r.a);
  const isSaved = (id) => shortlist.some((s) => s.facultyId === user.id && s.alumniId === id);

  const remove = (a) => {
    toggleShortlist(user.id, a.id);
    toast(`Removed ${a.name} from shortlist`);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Shortlist</h1>
          <p className="page-sub">Alumni you have saved for future events. Unavailable alumni are skipped when you invite everyone.</p>
        </div>
        {inviteable.length > 0 && (
          <button className="btn btn-primary" onClick={() => setInviting(inviteable)}>
            <Send size={17} /> Invite all ({inviteable.length})
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Bookmark} title="Your shortlist is empty" text="Tap the bookmark on any alumni card in Find Guests to save them here.">
          <Link to="/guest-finder" className="btn btn-primary">Find guests</Link>
        </EmptyState>
      ) : (
        <div className="stack">
          {rows.map(({ entry, a }) => {
            const pending = invitations.some((v) => v.facultyId === user.id && v.alumniId === a.id && v.status === "pending");
            const off = a.guest === "unavailable";
            return (
              <div className="card req-card" key={a.id}>
                <Avatar name={a.name} size={48} />
                <div className="req-body">
                  <div className="req-top">
                    <div>
                      <h3>{a.name}</h3>
                      <p className="muted small">{a.role} · {a.company}</p>
                    </div>
                    <span className={`avail avail-${a.guest}`}>{GUEST_LABELS[a.guest]}</span>
                  </div>
                  <div className="chips">
                    <span className={`type-badge type-${CLASSES[a.cls].tone}`}>{CLASSES[a.cls].label}</span>
                    {pending && <span className="chip chip-green">Invitation pending</span>}
                  </div>
                  <NoteField entry={entry} onSave={(t) => setShortlistNote(user.id, a.id, t)} />
                  <p className="muted small" style={{ marginTop: 6 }}>Saved on {fmtDate(entry.addedAt)}</p>
                  <div className="req-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => setViewing(a)}><Eye size={15} /> View profile</button>
                    <button className="btn btn-primary btn-sm" disabled={off} onClick={() => setInviting([a])}>
                      <Send size={15} /> {off ? "Not available" : "Invite"}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(a)}><Trash2 size={14} /> Remove</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewing && (
        <AlumniProfileModal
          alumnus={viewing}
          saved={isSaved(viewing.id)}
          onToggleSave={() => {
            remove(viewing);
            setViewing(null);
          }}
          onInvite={(a) => { setViewing(null); setInviting([a]); }}
          onClose={() => setViewing(null)}
        />
      )}
      {inviting && <InviteModal people={inviting} onClose={() => setInviting(null)} />}
    </div>
  );
}