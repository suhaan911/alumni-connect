import { useAuth } from "../context/AuthContext";
import StudentProfileForm from "./StudentProfileForm";
import AlumniProfileForm from "./AlumniProfileForm";

export default function ProfileEdit() {
  const { user } = useAuth();
  return user.role === "alumni" ? <AlumniProfileForm /> : <StudentProfileForm />;
}
