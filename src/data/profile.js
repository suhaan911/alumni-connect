export const ACHIEVEMENT_TYPES = {
  certificate: "Certificate",
  award: "Award",
  achievement: "Achievement",
  publication: "Publication",
  project: "Project",
  other: "Other",
};

export const MAX_ACHIEVEMENTS = 12;

// Shrinks a picked image so it fits in browser storage. size > 0 crops a centred square.
export function resizeImage(file, { max = 1000, size = 0, quality = 0.8 } = {}) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      let sx = 0, sy = 0, sw = img.width, sh = img.height, dw, dh;
      if (size) {
        const s = Math.min(sw, sh);
        sx = (sw - s) / 2; sy = (sh - s) / 2; sw = s; sh = s;
        dw = size; dh = size;
      } else {
        const k = Math.min(1, max / Math.max(sw, sh));
        dw = Math.round(sw * k); dh = Math.round(sh * k);
      }
      const canvas = document.createElement("canvas");
      canvas.width = dw; canvas.height = dh;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, dw, dh);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Not an image")); };
    img.src = url;
  });
}

/**
 * Turns whatever the alumnus pastes from LinkedIn into an embeddable post.
 * Accepts a post link, a feed/update link, or the full <iframe> code from "Embed this post".
 */
export function parseLinkedInPost(input) {
  const raw = (input || "").trim();
  if (!raw) return null;
  const iframe = raw.match(/src=["']([^"']+)["']/i);
  const text = iframe ? iframe[1] : raw;

  if (/^https?:\/\//i.test(text)) {
    try {
      const host = new URL(text).hostname;
      if (!/(^|\.)linkedin\.com$/i.test(host)) return null;
    } catch {
      return null;
    }
  }

  let urn = null;
  let m = text.match(/urn:li:(share|ugcPost|activity):(\d{8,})/i);
  if (m) urn = `urn:li:${m[1]}:${m[2]}`;
  if (!urn) {
    m = text.match(/[-/](activity|share|ugcPost)[-:](\d{10,})/i);
    if (m) urn = `urn:li:${m[1]}:${m[2]}`;
  }
  if (!urn) return null;

  // linkedin.com/posts/priya-nayak_topic-activity-123... carries the author's name in the link
  let author = "";
  const a = text.match(/linkedin\.com\/posts\/([^_/?#]+)_/i);
  if (a) {
    const words = a[1].split("-");
    if (words.length > 1 && /\d/.test(words[words.length - 1])) words.pop(); // random id LinkedIn adds
    author = words.filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  }

  return {
    urn,
    author,
    embed: `https://www.linkedin.com/embed/feed/update/${urn}`,
    url: `https://www.linkedin.com/feed/update/${urn}/`,
  };
}

export function cleanLinkedInProfile(input) {
  const v = (input || "").trim();
  if (!v) return "";
  const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withProto);
    if (!/(^|\.)linkedin\.com$/i.test(u.hostname)) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export const handleFromEmail = (email = "") => email.split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "");

// Page on LinkedIn that lists a member's own posts, so they can copy post links from it
export function linkedInActivityUrl(profileUrl) {
  const clean = cleanLinkedInProfile(profileUrl);
  if (!clean) return "https://www.linkedin.com/in/me/recent-activity/all/";
  const u = new URL(clean);
  return `${u.origin}${u.pathname.replace(/\/+$/, "")}/recent-activity/all/`;
}
