import { useRef, useState } from "react";
import { Award, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useToast } from "../context/ToastContext";
import {
  ACHIEVEMENT_TYPES, MAX_ACHIEVEMENTS, parseLinkedInPost, resizeImage,
} from "../data/profile";
import LinkedInMark from "./LinkedInMark";
import "../profile.css";

const blank = { title: "", type: "certificate", issuer: "", date: "", description: "", image: "" };

export default function AchievementsEditor({ value = [], onChange }) {
  const { toast } = useToast();
  const [mode, setMode] = useState(null); // null | "manual" | "linkedin"
  const [draft, setDraft] = useState(blank);
  const [link, setLink] = useState({ text: "", caption: "" });
  const file = useRef(null);
  const full = value.length >= MAX_ACHIEVEMENTS;
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  const close = () => { setMode(null); setDraft(blank); setLink({ text: "", caption: "" }); };

  const pickImage = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast("Please choose an image (photo or screenshot of the certificate)", "error");
    try {
      set("image", await resizeImage(f, { max: 1000, quality: 0.78 }));
    } catch {
      toast("Could not read that image", "error");
    }
  };

  const addManual = () => {
    if (!draft.title.trim()) return toast("Give the achievement a title", "error");
    onChange([{ ...draft, title: draft.title.trim(), id: Date.now() }, ...value]);
    close();
    toast("Added. Remember to save your profile.");
  };

  const addLinkedIn = () => {
    const post = parseLinkedInPost(link.text);
    if (!post) {
      return toast("That does not look like a LinkedIn post link. Copy it from the post's ⋯ menu.", "error");
    }
    if (value.some((a) => a.linkedin?.urn === post.urn)) return toast("This post is already added", "error");
    onChange([
      { id: Date.now(), type: "linkedin", title: link.caption.trim() || "LinkedIn post", linkedin: post, date: "" },
      ...value,
    ]);
    close();
    toast("LinkedIn post added. Remember to save your profile.");
  };

  const remove = (id) => onChange(value.filter((a) => a.id !== id));

  return (
    <div className="pf-editor">
      <div className="pf-editor-head">
        <div>
          <label>Achievements and certificates</label>
          <p className="muted small">Students see these on your profile. Up to {MAX_ACHIEVEMENTS}.</p>
        </div>
        {!mode && (
          <div className="pf-photo-actions">
            <button type="button" className="btn btn-outline btn-sm" disabled={full} onClick={() => setMode("manual")}>
              <Plus size={15} /> Add achievement
            </button>
            <button type="button" className="btn btn-outline btn-sm" disabled={full} onClick={() => setMode("linkedin")}>
              <LinkedInMark size={15} /> Add LinkedIn post
            </button>
          </div>
        )}
      </div>

      {mode === "manual" && (
        <div className="pf-draft">
          <div className="form-grid">
            <div className="field">
              <label>Title</label>
              <input value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. AWS Solutions Architect" />
            </div>
            <div className="field">
              <label>Type</label>
              <select value={draft.type} onChange={(e) => set("type", e.target.value)}>
                {Object.entries(ACHIEVEMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Issued by (optional)</label>
              <input value={draft.issuer} onChange={(e) => set("issuer", e.target.value)} placeholder="e.g. Amazon Web Services" />
            </div>
            <div className="field">
              <label>Date (optional)</label>
              <input type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Description (optional)</label>
            <textarea rows={2} value={draft.description} onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="field">
            <label>Picture of the certificate or achievement (optional)</label>
            {draft.image ? (
              <div className="pf-draft-img">
                <img src={draft.image} alt="" />
                <button type="button" className="btn btn-outline btn-sm" onClick={() => set("image", "")}>
                  <Trash2 size={15} /> Remove picture
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => file.current?.click()}>
                <ImagePlus size={15} /> Choose image
              </button>
            )}
            <input ref={file} type="file" accept="image/*" hidden onChange={pickImage} />
          </div>
          <div className="pf-photo-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={addManual}>Add to profile</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={close}><X size={15} /> Cancel</button>
          </div>
        </div>
      )}

      {mode === "linkedin" && (
        <div className="pf-draft">
          <div className="field">
            <label>LinkedIn post link</label>
            <input value={link.text} onChange={(e) => setLink((l) => ({ ...l, text: e.target.value }))} placeholder="https://www.linkedin.com/posts/..." />
            <small className="muted">
              On LinkedIn, open your post, click the ⋯ menu and choose <strong>Copy link to post</strong>.
              You can also paste the code from <strong>Embed this post</strong>. The post must be public.
            </small>
          </div>
          <div className="field">
            <label>Short caption (optional)</label>
            <input value={link.caption} onChange={(e) => setLink((l) => ({ ...l, caption: e.target.value }))} placeholder="e.g. Promoted to Senior Engineer" />
          </div>
          <div className="pf-photo-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={addLinkedIn}>Add post</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={close}><X size={15} /> Cancel</button>
          </div>
        </div>
      )}

      {value.length === 0 ? (
        <p className="muted small" style={{ marginTop: 10 }}>Nothing added yet.</p>
      ) : (
        <ul className="pf-editor-list">
          {value.map((a) => (
            <li key={a.id}>
              <span className="pf-editor-thumb">
                {a.image ? <img src={a.image} alt="" /> : a.type === "linkedin" ? <LinkedInMark size={18} /> : <Award size={18} />}
              </span>
              <span className="pf-editor-text">
                <strong>{a.title}</strong>
                <small className="muted">{a.type === "linkedin" ? "LinkedIn post" : ACHIEVEMENT_TYPES[a.type] || "Achievement"}{a.issuer ? ` · ${a.issuer}` : ""}</small>
              </span>
              <button type="button" className="icon-btn" aria-label="Remove" onClick={() => remove(a.id)}><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
