import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Pending from "./pages/Pending";
import DashboardHome from "./pages/DashboardHome";
import Profile from "./pages/Profile";
import ProfileEdit from "./pages/ProfileEdit";
import Account from "./pages/Account";
import FindAlumni from "./pages/FindAlumni";
import AlumniDetail from "./pages/AlumniDetail";
import Recommendations from "./pages/Recommendations";
import MyRequests from "./pages/MyRequests";
import IncomingRequests from "./pages/IncomingRequests";
import Messages from "./pages/Messages";
import Opportunities from "./pages/Opportunities";
import MyPostings from "./pages/MyPostings";
import Verification from "./pages/Verification";
import Moderation from "./pages/Moderation";
import GuestFinder from "./pages/GuestFinder";
import Shortlist from "./pages/Shortlist";
import Events from "./pages/Events";
import FacultyInvitations from "./pages/FacultyInvitations";
import GuestInvitations from "./pages/GuestInvitations";
import ManageFaculty from "./pages/ManageFaculty";
import AlumniApproval from "./pages/AlumniApproval";
import AlumniMonitoring from "./pages/AlumniMonitoring";
import WorkshopApprovals from "./pages/WorkshopApprovals";
import MyWorkshops from "./pages/MyWorkshops";
import AdminInvitations from "./pages/AdminInvitations";

const guard = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/pending" element={<Pending />} />

                <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                  <Route path="/dashboard" element={<DashboardHome />} />
                  <Route path="/account" element={<Account />} />
                  <Route path="/profile" element={guard(["student", "alumni"], <Profile />)} />
                  <Route path="/profile/edit" element={guard(["student", "alumni"], <ProfileEdit />)} />
                  <Route path="/messages" element={guard(["student", "alumni"], <Messages />)} />

                  {/* Student */}
                  <Route path="/find-alumni" element={guard(["student"], <FindAlumni />)} />
                  <Route path="/alumni/:id" element={guard(["student"], <AlumniDetail />)} />
                  <Route path="/recommendations" element={guard(["student"], <Recommendations />)} />
                  <Route path="/my-requests" element={guard(["student"], <MyRequests />)} />
                  <Route path="/opportunities" element={guard(["student"], <Opportunities />)} />

                  {/* Alumni */}
                  <Route path="/incoming-requests" element={guard(["alumni"], <IncomingRequests />)} />
                  <Route path="/guest-invitations" element={guard(["alumni"], <GuestInvitations />)} />
                  <Route path="/my-postings" element={guard(["alumni"], <MyPostings />)} />

                  {/* Faculty */}
                  <Route path="/guest-finder" element={guard(["faculty"], <GuestFinder />)} />
                  <Route path="/shortlist" element={guard(["faculty"], <Shortlist />)} />
                  <Route path="/events" element={guard(["faculty"], <Events />)} />
                  <Route path="/invitations" element={guard(["faculty"], <FacultyInvitations />)} />

                  <Route path="/my-workshops" element={guard(["alumni"], <MyWorkshops />)} />

                  {/* Head of Department */}
                  <Route path="/hod/alumni" element={guard(["hod"], <AlumniApproval />)} />
                  <Route path="/hod/monitoring" element={guard(["hod"], <AlumniMonitoring />)} />
                  <Route path="/hod/workshops" element={guard(["hod"], <WorkshopApprovals />)} />

                  {/* Admin */}
                  <Route path="/verification" element={guard(["admin"], <Verification />)} />
                  <Route path="/moderation" element={guard(["admin"], <Moderation />)} />
                  <Route path="/manage-faculty" element={guard(["admin"], <ManageFaculty />)} />
                  <Route path="/guest-overview" element={guard(["admin"], <AdminInvitations />)} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}