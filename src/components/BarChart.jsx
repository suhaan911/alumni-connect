import { useEffect, useState } from "react";

export default function BarChart({ data, height = 190 }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 120);
    return () => clearTimeout(t);
  }, []);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="bars" style={{ height }}>
      {data.map((d) => (
        <div className="bar-col" key={d.label}>
          <span className="bar-val">{d.value}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ height: on ? `${(d.value / max) * 100}%` : "0%", background: d.color || "var(--primary)" }}
            />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}