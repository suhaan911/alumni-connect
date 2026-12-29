import { Navigate, useNavigate } from "react-router-dom";
import { Clock, XCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Pending() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" replace />;
  if (user.status === "verified" && user.hodStatus !== "pending") return <Navigate to="/dashboard" replace />;

  const rejected = user.status === "rejected";
  const waitingHod = user.hodStatus === "pending";
  const hodRejected = rejected && user.hodStatus === "rejected";
  return (
    <div className="auth-wrap">
      <div className="card auth-card" style={{ textAlign: "center" }}>
        {rejected ? (
          <XCircle size={44} color="#dc2626" style={{ margin: "0 auto 12px" }} />
        ) : (
          <Clock size={44} color="#d97706" style={{ margin: "0 auto 12px" }} />
        )}
        <h2>{rejected ? "Verification declined" : waitingHod ? "Waiting for HOD approval" : "Verification pending"}</h2>
        <p className="sub">
          {hodRejected
            ? `The Head of Department did not approve your alumni account.${user.hodNote ? " Reason: " + user.hodNote : ""} Please contact the department.`
            : rejected
              ? "An administrator could not verify your alumni account. Please contact the placement office."
              : waitingHod
                ? "An administrator has verified your account. The Head of Department will give the final approval, and then you will be visible to students."
                : "An administrator will verify your alumni account soon. You will be visible to students once approved."}
        </p>
        <button className="btn btn-outline btn-block" onClick={() => { logout(); navigate("/"); }}>
          Back to home
        </button>
      </div>
    </div>
  );
}