import { useLocation } from "react-router-dom";

export default function ComingSoon() {
  const { pathname } = useLocation();
  const title = pathname.slice(1).replace(/-/g, " ");
  return (
    <div>
      <h1 className="page-title" style={{ textTransform: "capitalize" }}>{title}</h1>
      <div className="card empty">This page is coming in the next round.</div>
    </div>
  );
}