import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.status === "disabled") return <Navigate to="/login" replace />;
  if (user.role === "alumni" && (user.status !== "verified" || user.hodStatus === "pending")) return <Navigate to="/pending" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}