import { useAuth } from "../context/AuthContext";
import StudentProfileForm from "./StudentProfileForm";
import AlumniProfileForm from "./AlumniProfileForm";
import StaffProfileForm from "./StaffProfileForm";

export default function ProfileEdit() {
  const { user } = useAuth();
  if (user.role === "alumni") return <AlumniProfileForm />;
  if (["faculty", "hod", "admin"].includes(user.role)) return <StaffProfileForm />;
  return <StudentProfileForm />;
}
