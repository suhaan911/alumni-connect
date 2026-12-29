import { useAuth } from "../context/AuthContext";
import Dashboard from "./Dashboard";
import FacultyDashboard from "./FacultyDashboard";
import HodDashboard from "./HodDashboard";

export default function DashboardHome() {
  const { user } = useAuth();
  if (user.role === "hod") return <HodDashboard />;
  return user.role === "faculty" ? <FacultyDashboard /> : <Dashboard />;
}
