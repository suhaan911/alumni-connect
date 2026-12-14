import { useState } from "react";
import { BadgeCheck, BookOpen, ImagePlus, Medal, Pencil, Plus, Rocket, Trash2, Trophy } from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import EmptyState from "./EmptyState";
import Modal from "./Modal";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { ACH_TYPES } from "../data/achievements";
import { fmtDate } from "../data/constants";
import { fileToDataUrl } from "../utils/image";

const ICONS = { achievement: Trophy, certificate: BadgeCheck, award: Medal, publication: BookOpen, project: Rocket };
const gradient = (type) => {
  const t = ACH_TYPES[type] || ACH_TYPES.achievement;
  return `linear-gradient(135deg,${t.c1},${t.c2})`;
};

function AchievementForm({ item, onSave, onClose }) {
  const { toast } = useToast();
  const today = new Date().toLocaleDateString("en-CA");
  const [form, setForm] = useState(() =>
    item
      ? { type: item.type, title: item.title, description: item.description || "", date: item.date, image: item.image || "" }
      : { type: "achievement", title: "", description: "", date: today, image: "" }
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      set("image", await fileToDataUrl(file, { maxSize: 900, quality: 0.8 }));
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (form.title.trim().length < 3) err.title = "Add a title (at least 3 characters)";
    if (!form.date) err.date = "Pick a date";
    else if (form.date > today) err.date = "Date cannot be in the future";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSave({ ...form, title: form.title.trim(), description: form.description.trim() });
  };

  return (
    <Modal title={item ? "Edit Post" : "New Achievement"} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label>Type</label>
          <select value={form.type} onChange={(e) => set("type", e.target.value)}>
            {Object.entries(ACH_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Title</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. AWS Certified Solutions Architect" />
          {errors.title && <small className="field-error">{errors.title}</small>}
        </div>
        <div className="field">
          <label>Date</label>
          <input type="date" max={today} value={form.date} onChange={(e) => set("date", e.target.value)} />
          {errors.date && <small className="field-error">{errors.date}</small>}
        </div>
        <div className="field">
          <label>Description (optional)</label>
          <textarea rows={3} maxLength={400} value={form.description} onChange={(e) => set("description", e.target.value)}
            placeholder="Tell students a little about it..." />
        </div>
        <div className="field">
          <label>Photo or certificate image (optional)</label>
          {form.image && <img className="ach-preview" src={form.image} alt="Preview" />}
          <div className="photo-actions">
            <label className={"btn btn-outline btn-sm" + (busy ? " disabled-label" : "")}>
              <ImagePlus size={15} /> {form.image ? "Change image" : "Choose image"}
              <input type="file" accept="image/*" hidden onChange={pick} disabled={busy} />
            </label>
            {form.image && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => set("image", "")}>
                <Trash2 size={14} /> Remove
              </button>
            )}
          </div>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary">{item ? "Save changes" : "Post"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function AchievementsSection({ alumniId, isOwner }) {
  const { achievements, addAchievement, updateAchievement, deleteAchievement } = useData();
  const { toast } = useToast();
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | an achievement
  const [deleting, setDeleting] = useState(null);

  const mine = achievements
    .filter((a) => a.alumniId === alumniId)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  const save = (data) => {
    if (editing === "new") {
      addAchievement({ alumniId, ...data });
      toast("Posted to your profile");
    } else {
      updateAchievement({ ...editing, ...data });
      toast("Post updated");
    }
    setEditing(null);
  };

  const remove = () => {
    deleteAchievement(deleting.id);
    toast("Post deleted");
    setDeleting(null);
  };

  const ViewIcon = viewing ? ICONS[viewing.type] || Trophy : Trophy;

  return (
    <div>
      <div className="ach-head">
        <h3>Achievements & certificates ({mine.length})</h3>
        {isOwner && (
          <button className="btn btn-primary btn-sm" onClick={() => setEditing("new")}>
            <Plus size={16} /> Add post
          </button>
        )}
      </div>

      {mine.length === 0 ? (
        <EmptyState icon={Trophy} title="No posts yet"
          text={isOwner ? "Share an achievement or certificate so students can see your journey." : "This alumnus has not shared any achievements yet."}>
          {isOwner && <button className="btn btn-primary" onClick={() => setEditing("new")}>Add your first post</button>}
        </EmptyState>
      ) : (
        <div className="ach-grid">
          {mine.map((a) => {
            const Icon = ICONS[a.type] || Trophy;
            return (
              <button key={a.id} className="ach-tile" onClick={() => setViewing(a)} aria-label={a.title}
                style={a.image ? undefined : { background: gradient(a.type) }}>
                {a.image ? (
                  <img src={a.image} alt={a.title} />
                ) : (
                  <div className="ach-placeholder"><Icon size={34} /><span>{a.title}</span></div>
                )}
                <span className="ach-badge"><Icon size={14} /></span>
                <div className="ach-overlay">
                  <strong>{a.title}</strong>
                  <span>{ACH_TYPES[a.type]?.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {viewing && (
        <Modal title={ACH_TYPES[viewing.type]?.label || "Post"} onClose={() => setViewing(null)}>
          <div className="ach-view">
            {viewing.image ? (
              <img src={viewing.image} alt={viewing.title} />
            ) : (
              <div className="ach-view-ph" style={{ background: gradient(viewing.type) }}><ViewIcon size={48} /></div>
            )}
            <h3>{viewing.title}</h3>
            <p className="muted small">{fmtDate(viewing.date)}</p>
            {viewing.description && <p>{viewing.description}</p>}
            {isOwner && (
              <div className="modal-actions">
                <button className="btn btn-outline btn-sm" onClick={() => { setEditing(viewing); setViewing(null); }}>
                  <Pencil size={14} /> Edit
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => { setDeleting(viewing); setViewing(null); }}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {editing && <AchievementForm item={editing === "new" ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmModal
          title="Delete this post?"
          message={`“${deleting.title}” will be removed from your profile.`}
          confirmLabel="Delete" danger
          onConfirm={remove} onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
