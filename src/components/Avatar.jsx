import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";

const palettes = [
  ["#6366f1", "#8b5cf6"], ["#0ea5e9", "#6366f1"], ["#10b981", "#0ea5e9"],
  ["#f59e0b", "#ef4444"], ["#ec4899", "#8b5cf6"], ["#14b8a6", "#22c55e"],
];

// src: pass a photo to show it, pass "" to force initials, or leave it out to look the
// photo up by name (demo shortcut; the API will return a photo URL in Phase 2).
export default function Avatar({ name = "?", size = 44, src }) {
  const { users } = useAuth();
  const { alumni, students } = useData();

  const photo =
    src ??
    (alumni.find((a) => a.name === name)?.photo ||
      students.find((s) => s.name === name)?.photo ||
      users.find((u) => u.name === name)?.photo ||
      "");

  if (photo) {
    return <img className="avatar-circle avatar-img" src={photo} alt={name} style={{ width: size, height: size }} />;
  }

  const idx = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palettes.length;
  const [c1, c2] = palettes[idx];
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div
      className="avatar-circle"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg,${c1},${c2})` }}
    >
      {initials}
    </div>
  );
}
