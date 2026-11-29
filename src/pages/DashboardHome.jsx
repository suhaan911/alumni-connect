import { useAuth } from "../context/AuthContext";
import Dashboard from "./Dashboard";
import FacultyDashboard from "./FacultyDashboard";

export default function DashboardHome() {
  const { user } = useAuth();
  return user.role === "faculty" ? <FacultyDashboard /> : <Dashboard />;
}