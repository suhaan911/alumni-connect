import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const DISABLED = "This account has been deactivated. Please contact the administrator.";

// A database row becomes the same user shape the rest of the app already uses
const toUser = ({ details, ...row }) => ({ ...details, ...row });

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [uid, setUid] = useState(null);
  const [ready, setReady] = useState(false);

  const loadUsers = useCallback(async () => {
    const { data, error } = await supabase.from("profiles").select("*").order("id");
    if (error) {
      console.error(error);
      return [];
    }
    const list = data.map(toUser);
    setUsers(list);
    return list;
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const id = data.session?.user.id || null;
      if (id) await loadUsers();
      setUid(id);
      setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setUid(null);
        setUsers([]);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, [loadUsers]);

  const found = users.find((u) => u.uid === uid);
  const user = found && found.status !== "disabled" ? found : null;

  const startSession = async (id) => {
    const list = await loadUsers();
    const me = list.find((u) => u.uid === id);
    if (!me) {
      await supabase.auth.signOut();
      return { ok: false, error: "Could not load your profile. Please try again." };
    }
    if (me.status === "disabled") {
      await supabase.auth.signOut();
      return { ok: false, error: DISABLED };
    }
    setUid(id);
    return { ok: true, user: me };
  };

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, error: error.message };
    return startSession(data.user.id);
  };

  const register = async ({ name, email, password, role, gradYear }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name, role, gradYear: role === "student" ? gradYear : null } },
    });
    if (error) return { ok: false, error: error.message };
    if (!data.session) return { ok: false, error: "Please confirm your email, then log in." };
    return startSession(data.user.id);
  };

  const logout = () => supabase.auth.signOut();

  // Admin / HOD only (the database enforces this)
  const setUserStatus = async (id, status) => {
    const { error } = await supabase.rpc("set_user_status", { target_id: id, new_status: status });
    if (error) console.error(error);
    await loadUsers();
  };

  const setAccountDisabled = (id, disabled) => setUserStatus(id, disabled ? "disabled" : "verified");

  const updateAccount = async (id, patch) => {
    const current = users.find((u) => u.id === id);
    if (!current) return;
    const { uid: _u, id: _i, email: _e, role: _r, password: _p, name, status, ...rest } = patch;

    if (name !== undefined || Object.keys(rest).length) {
      const { uid: _cu, id: _ci, email: _ce, role: _cr, name: oldName, status: _cs, ...details } = current;
      const { error } = await supabase
        .from("profiles")
        .update({ name: name ?? oldName, details: { ...details, ...rest } })
        .eq("id", id);
      if (error) console.error(error);
    }
    if (status !== undefined && status !== current.status) await setUserStatus(id, status);
    else await loadUsers();
  };

  const changePassword = async (id, current, next) => {
    const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
    if (error) return { ok: false, error: "Current password is incorrect" };
    const res = await supabase.auth.updateUser({ password: next });
    return res.error ? { ok: false, error: res.error.message } : { ok: true };
  };

  // These need server-side access, so they are done in the Supabase dashboard for now
  const addFaculty = () => ({ ok: false, error: "Add faculty from the Supabase dashboard for now" });
  const resetPassword = () => window.alert("Password reset is not available in the app yet.");

  const convertUsersToAlumni = useCallback(async (entries) => {
    if (!entries?.length) return;
    const results = await Promise.all(
      entries.map((e) => supabase.rpc("convert_to_alumni", { target_id: e.id }))
    );
    if (results.some((r) => r.data === true)) await loadUsers();
  }, [loadUsers]);

  if (!ready) return null;

  return (
    <AuthContext.Provider
      value={{
        user, users, login, register, logout, setUserStatus,
        updateAccount, changePassword, addFaculty, resetPassword, setAccountDisabled,
        convertUsersToAlumni,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
