import { useEffect, useState } from "react";

// Fake loading delay so pages show skeletons like a real app would
export function useFakeLoad(ms = 500) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}

export function Skeleton({ height = 20, width = "100%", radius = 10 }) {
  return <div className="skeleton" style={{ height, width, borderRadius: radius }} />;
}

export function StatSkeletons() {
  return (
    <div className="stat-grid">
      {[0, 1, 2, 3].map((i) => (
        <div className="card" key={i}><Skeleton height={52} /></div>
      ))}
    </div>
  );
}

export function CardSkeletons({ count = 6, height = 190 }) {
  return (
    <div className="grid-cards">
      {Array.from({ length: count }).map((_, i) => (
        <div className="card" key={i}><Skeleton height={height} /></div>
      ))}
    </div>
  );
}