import { createContext, useContext, useEffect, useState } from "react";
import { initialUsers } from "../data/mockData";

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

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers);
  const [sessionId, setSessionId] = useState(() => {
    const s = localStorage.getItem("ac_session");
    return s ? Number(s) : null;
  });

  useEffect(() => localStorage.setItem("ac_users", JSON.stringify(users)), [users]);

  // The logged-in user is always read from the users list, so status changes show up instantly
  const user = users.find((u) => u.id === sessionId) || null;

  const startSession = (id) => {
    setSessionId(id);
    localStorage.setItem("ac_session", String(id));
  };

  const login = (email, password) => {
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) return { ok: false, error: "Invalid email or password" };
    startSession(found.id);
    return { ok: true, user: found };
  };

  const register = ({ name, email, password, role }) => {
    if (users.some((u) => u.email === email))
      return { ok: false, error: "This email is already registered" };
    const newUser = {
      id: Date.now(), name, email, password, role,
      status: role === "alumni" ? "pending" : "verified",
    };
    setUsers((prev) => [...prev, newUser]);
    startSession(newUser.id);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setSessionId(null);
    localStorage.removeItem("ac_session");
  };

  // Used by the admin to approve / reject alumni
  const setUserStatus = (id, status) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));

  return (
    <AuthContext.Provider value={{ user, users, login, register, logout, setUserStatus }}>
      {children}
    </AuthContext.Provider>
  );
}