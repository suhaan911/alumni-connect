import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { initialUsers as demoUsers } from "../data/mockData";
import { USE_MOCK_DATA } from "../data/config";
import { todayStr } from "../services/graduation";

// With demo data off, only the admin account is kept so someone can still log in
const initialUsers = USE_MOCK_DATA ? demoUsers : demoUsers.filter((u) => u.role === "admin" || u.role === "hod");

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function loadUsers() {
  try {
    const s = localStorage.getItem("ac_users");
    if (!s) return initialUsers;
    const saved = JSON.parse(s);
    // add any demo accounts that were created after the browser saved its copy
    const missing = initialUsers.filter((u) => !saved.some((x) => x.email === u.email));
    return [...saved, ...missing];
  } catch {
    return initialUsers;
  }
}

const sameEmail = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers);
  const [sessionId, setSessionId] = useState(() => {
    const s = localStorage.getItem("ac_session");
    return s ? Number(s) : null;
  });

  useEffect(() => localStorage.setItem("ac_users", JSON.stringify(users)), [users]);

  // The logged-in user is always read from the users list, so changes show up instantly
  const user = users.find((u) => u.id === sessionId) || null;

  const startSession = (id) => {
    setSessionId(id);
    localStorage.setItem("ac_session", String(id));
  };

  const login = (email, password) => {
    const found = users.find((u) => sameEmail(u.email, email) && u.password === password);
    if (!found) return { ok: false, error: "Invalid email or password" };
    if (found.status === "disabled")
      return { ok: false, error: "This account has been deactivated. Please contact the administrator." };
    startSession(found.id);
    return { ok: true, user: found };
  };

  const register = ({ name, email, password, role, gradYear }) => {
    if (users.some((u) => sameEmail(u.email, email)))
      return { ok: false, error: "This email is already registered" };
    const newUser = {
      id: Date.now(), name, email, password, role,
      status: role === "alumni" ? "pending" : "verified",
      ...(role === "student" && gradYear ? { gradYear: Number(gradYear) } : {}),
    };
    setUsers((prev) => [...prev, newUser]);
    startSession(newUser.id);
    return { ok: true, user: newUser };
  };

  const socialLogin = (email, name) => {
    const clean = email.trim().toLowerCase();
    const existing = users.find((x) => x.email.toLowerCase() === clean);
    if (existing) {
      if (existing.status === "disabled") {
        return { ok: false, error: "This account has been deactivated. Please contact the administrator." };
      }
      setUserId(existing.id);
      localStorage.setItem("ac_session", String(existing.id));
      return { ok: true, user: existing };
    }
    const id = Date.now();
    const newUser = {
      id,
      name: name?.trim() || clean.split("@")[0],
      email: clean,
      password: "",
      role: "student",
      status: "verified",
    };
    setUsers((prev) => [...prev, newUser]);
    setUserId(id);
    localStorage.setItem("ac_session", String(id));
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setSessionId(null);
    localStorage.removeItem("ac_session");
  };

  // Used by the admin to approve / reject alumni
  const setUserStatus = (id, status) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));

  // ---- Account management (Flask API will replace these later) ----
  const updateAccount = (id, patch) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));

  const changePassword = (id, current, next) => {
    const u = users.find((x) => x.id === id);
    if (!u || u.password !== current) return { ok: false, error: "Current password is incorrect" };
    setUsers((prev) => prev.map((x) => (x.id === id ? { ...x, password: next } : x)));
    return { ok: true };
  };

  const addFaculty = ({ name, email, password, department, designation }) => {
    if (users.some((u) => sameEmail(u.email, email)))
      return { ok: false, error: "This email is already registered" };
    const f = { id: Date.now(), name, email, password, role: "faculty", status: "verified", department, designation };
    setUsers((prev) => [...prev, f]);
    return { ok: true, user: f };
  };

  const resetPassword = (id, password) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, password } : u)));

  const setAccountDisabled = (id, disabled) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: disabled ? "disabled" : "verified" } : u)));

  // Convert one or more graduated student accounts to auto-verified alumni
  const convertUsersToAlumni = useCallback((entries) => {
    if (!entries?.length) return;
    const byId = new Map(entries.map((e) => [e.id, e.gradYear]));
    const graduatedAt = todayStr();
    setUsers((prev) => {
      let changed = false;
      const next = prev.map((u) => {
        if (!byId.has(u.id) || u.role !== "student") return u;
        changed = true;
        return {
          ...u,
          role: "alumni",
          status: "verified",
          gradYear: Number(byId.get(u.id) || u.gradYear || new Date().getFullYear()),
          graduatedAt,
          convertedFromStudent: true,
        };
      });
      return changed ? next : prev;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user, users, login, socialLogin, register, logout, setUserStatus,
        updateAccount, changePassword, addFaculty, resetPassword, setAccountDisabled,
        convertUsersToAlumni,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}