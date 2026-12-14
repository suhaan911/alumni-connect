import { Link } from "react-router-dom";
import { UserRound } from "lucide-react";
import EmptyState from "../components/EmptyState";
import ProfileView from "../components/ProfileView";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";

export default function Profile() {
  const { user } = useAuth();
  const { alumni, students } = useData();

  const person = user.role === "alumni"
    ? alumni.find((a) => a.id === user.id)
    : students.find((s) => s.id === user.id);

  if (!person) {
    return (
      <EmptyState icon={UserRound} title="Set up your profile" text="Add your photo, bio and details so people can find and know you.">
        <Link to="/profile/edit" className="btn btn-primary">Create profile</Link>
      </EmptyState>
    );
  }

  return <ProfileView person={person} kind={user.role} />;
}
