import { useAuth } from "../context/AuthContext";
import StudentProfileForm from "./StudentProfileForm";
import AlumniProfileForm from "./AlumniProfileForm";

export default function Profile() {
  const { user } = useAuth();
  return user.role === "alumni" ? <AlumniProfileForm /> : <StudentProfileForm />;
}