import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Search, Sparkles, Send, MessageSquare, Briefcase,
  User, ShieldCheck, FileWarning, LogOut, Inbox, PlusSquare, GraduationCap,
  Award, Mail, Bookmark, UserCog, CalendarDays, Presentation, Activity,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";

const menus = {
  student: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/find-alumni", label: "Find Alumni", icon: Search },
    { to: "/recommendations", label: "Matches", icon: Sparkles },
    { to: "/my-requests", label: "Requests", icon: Send },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: "/opportunities", label: "Opportunities", icon: Briefcase },
    { to: "/profile", label: "Profile", icon: User },
  ],
  alumni: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/incoming-requests", label: "Requests", icon: Inbox },
    { to: "/guest-invitations", label: "Invitations", icon: Mail },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: "/my-postings", label: "My Postings", icon: PlusSquare },
    { to: "/my-workshops", label: "Workshops", icon: Presentation },
    { to: "/profile", label: "Profile", icon: User },
  ],
  faculty: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/guest-finder", label: "Find Guests", icon: Award },
    { to: "/shortlist", label: "Shortlist", icon: Bookmark },
    { to: "/events", label: "Events", icon: CalendarDays },
    { to: "/invitations", label: "Invitations", icon: Mail },
    { to: "/account", label: "Profile", icon: User },
  ],
  hod: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/verification", label: "Alumni Approval", icon: ShieldCheck },
    { to: "/hod/monitoring", label: "Monitoring", icon: Activity },
    { to: "/hod/workshops", label: "Workshops", icon: Presentation },
    { to: "/account", label: "Account", icon: User },
  ],
  admin: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/verification", label: "Verification", icon: ShieldCheck },
    { to: "/moderation", label: "Moderation", icon: FileWarning },
    { to: "/manage-faculty", label: "Faculty", icon: UserCog },
    { to: "/guest-overview", label: "Invitations", icon: Mail },
    { to: "/account", label: "Account", icon: User },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { alumni, students } = useData();
  const photo = (alumni.find((a) => a.id === user.id) || students.find((s) => s.id === user.id))?.photo;
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo"><GraduationCap size={26} /> AlumniConnect</div>
        <nav className="nav-list">
          {menus[user.role].map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              <Icon size={19} /> <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="nav-link logout" onClick={handleLogout}>
          <LogOut size={19} /> <span>Logout</span>
        </button>
      </aside>

      <div className="main">
        <header className="topbar">
          <strong>Welcome, {user.name.replace(/^(Dr|Prof)\.?\s+/i, "").split(" ")[0]} 👋</strong>
          <div className="topbar-right">
            <NotificationBell />
            <ThemeToggle />
            <Link to="/account" className="user-chip" title="My account">
              <div className="avatar" style={photo ? { backgroundImage: `url(${photo})`, backgroundSize: "cover", backgroundPosition: "center", color: "transparent" } : undefined}>{user.name[0]}</div>
              <div><span>{user.name}</span><small>{user.role === "hod" ? "HOD" : user.role}</small></div>
            </Link>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}