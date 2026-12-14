import { useEffect, useState } from "react";
import { Award, ExternalLink, FileBadge, Trophy, X, BookOpen, Rocket, Medal } from "lucide-react";
import LinkedInMark from "./LinkedInMark";
import { ACHIEVEMENT_TYPES } from "../data/profile";
import { fmtDate } from "../data/constants";
import "../profile.css";

const ICONS = { certificate: FileBadge, award: Trophy, achievement: Medal, publication: BookOpen, project: Rocket, other: Award };

function Tile({ item, onOpen }) {
  const Icon = ICONS[item.type] || Award;
  const isLi = item.type === "linkedin";
  return (
    <button type="button" className={`pf-tile pf-tile-${isLi ? "linkedin" : item.type}`} onClick={() => onOpen(item)}>
      {item.image ? (
        <img src={item.image} alt={item.title} />
      ) : (
        <span className="pf-tile-fill">
          {isLi ? <LinkedInMark size={34} /> : <Icon size={34} />}
          <strong>{item.title}</strong>
        </span>
      )}
      <span className="pf-tile-badge">{isLi ? <LinkedInMark size={13} /> : <Icon size={13} />}</span>
      <span className="pf-tile-hover"><strong>{item.title}</strong></span>
    </button>
  );
}

function Viewer({ item, onClose }) {
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation(); // close only this viewer, not a profile popup behind it
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const isLi = item.type === "linkedin";
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal card pf-viewer" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{item.title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="chips" style={{ marginTop: 0 }}>
          <span className="chip">{isLi ? "LinkedIn post" : ACHIEVEMENT_TYPES[item.type] || "Achievement"}</span>
          {item.issuer && <span className="chip chip-green">{item.issuer}</span>}
          {item.date && <span className="chip">{fmtDate(item.date)}</span>}
        </div>
        {item.image && <img className="pf-viewer-img" src={item.image} alt={item.title} />}
        {item.description && <p className="muted" style={{ margin: "10px 0" }}>{item.description}</p>}
        {isLi && item.linkedin && (
          <div className="pf-li-card">
            <span className="pf-li-logo"><LinkedInMark size={26} /></span>
            <div className="pf-li-text">
              <strong>{item.linkedin.author ? `Post by ${item.linkedin.author}` : "Post on LinkedIn"}</strong>
              <span className="muted small">Shared on LinkedIn</span>
            </div>
            <a className="btn btn-primary btn-sm" href={item.linkedin.url} target="_blank" rel="noreferrer noopener">
              <ExternalLink size={15} /> View post
            </a>
          </div>
        )}
        {isLi && item.linkedin && !preview && (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreview(true)}>
            Show preview here
          </button>
        )}
        {isLi && item.linkedin && preview && (
          <>
            <iframe className="pf-embed" src={item.linkedin.embed} title={item.title} loading="lazy" allowFullScreen />
            <small className="muted">Blank? The post may be private, or LinkedIn is blocking previews. Use View post instead.</small>
          </>
        )}
      </div>
    </div>
  );
}

export default function AchievementsGrid({ items = [], empty }) {
  const [open, setOpen] = useState(null);
  if (items.length === 0) return empty || <p className="muted">No achievements added yet.</p>;
  return (
    <>
      <div className="pf-grid">
        {items.map((it) => <Tile key={it.id} item={it} onOpen={setOpen} />)}
      </div>
      {open && <Viewer item={open} onClose={() => setOpen(null)} />}
    </>
  );
}
