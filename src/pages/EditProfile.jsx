import { useAuth } from "../context/AuthContext";
import AlumniProfileForm from "./AlumniProfileForm";
import StudentProfileForm from "./StudentProfileForm";

// Always edits the logged-in account, so nobody can edit another person's profile
export default function EditProfile() {
  const { user } = useAuth();
  return user.role === "alumni" ? <AlumniProfileForm /> : <StudentProfileForm />;
}
