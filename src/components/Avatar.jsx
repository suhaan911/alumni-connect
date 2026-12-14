import { useData } from "../context/DataContext";

const palettes = [
  ["#6366f1", "#8b5cf6"], ["#0ea5e9", "#6366f1"], ["#10b981", "#0ea5e9"],
  ["#f59e0b", "#ef4444"], ["#ec4899", "#8b5cf6"], ["#14b8a6", "#22c55e"],
];

// Shows the person's profile photo when they have one, otherwise their initials.
// Pass `src` to force a specific picture (or "" to force initials).
export default function Avatar({ name = "?", size = 44, src }) {
  const data = useData();
  const photo =
    src !== undefined
      ? src
      : data?.alumni.find((a) => a.name === name)?.photo ||
        data?.students.find((s) => s.name === name)?.photo ||
        "";
  const idx = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palettes.length;
  const [c1, c2] = palettes[idx];
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div
      className="avatar-circle"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg,${c1},${c2})`, overflow: "hidden" }}
    >
      {photo ? (
        <img src={photo} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      ) : (
        initials
      )}
    </div>
  );
}
