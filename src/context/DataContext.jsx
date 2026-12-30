import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { seedAlumni, seedStudents, seedOpportunities } from "../data/seedData";
import { seedInvitations } from "../data/faculty";
import { seedEvents, migrateInvitations } from "../data/events";
import { seedWorkshops } from "../data/workshops";
import { USE_MOCK_DATA } from "../data/config";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { buildAlumniFromStudent, isDegreeComplete } from "../services/graduation";
import { supabase } from "../services/supabaseClient";

const DataContext = createContext(null);
const demo = (seed) => (USE_MOCK_DATA ? seed : []);
export const useData = () => useContext(DataContext);

function load(key, fallback) {
  try {
    const s = localStorage.getItem(key);
    return s ? JSON.parse(s) : fallback;
  } catch {
    return fallback;
  }
}

const upsert = (setList, item) =>
  setList((prev) =>
    prev.some((x) => x.id === item.id) ? prev.map((x) => (x.id === item.id ? item : x)) : [...prev, item]
  );

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

export function DataProvider({ children }) {
  const { toast } = useToast();
  const { user, users, convertUsersToAlumni } = useAuth();
  const notifiedGradRef = useRef(new Set());
  // Photos and certificates are stored in the browser for now, so guard against a full browser store
  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      toast("Browser storage is full. Remove a photo or certificate image.", "error");
    }
  };
  const [alumni, setAlumni] = useState(() => load("ac2_alumni", demo(seedAlumni)));
  const [students, setStudents] = useState(() => load("ac2_students", demo(seedStudents)));
  const [requests, setRequests] = useState(() => []);
  const [messages, setMessages] = useState(() => []);
  const [opportunities, setOpportunities] = useState(() => load("ac2_opps", demo(seedOpportunities)));
  const [workshops, setWorkshops] = useState(() => load("ac2_workshops", demo(seedWorkshops)));
  const [shortlist, setShortlist] = useState(() => load("ac2_shortlist", []));

  // Events and invitations are loaded together so older invitations get linked to an event
  const [boot] = useState(() =>
    migrateInvitations(load("ac2_events", demo(seedEvents)), load("ac2_invites", demo(seedInvitations)))
  );
  const [events, setEvents] = useState(boot.events);
  const [invitations, setInvitations] = useState(boot.invitations);

  useEffect(() => save("ac2_alumni", alumni), [alumni]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => save("ac2_students", students), [students]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => localStorage.setItem("ac2_opps", JSON.stringify(opportunities)), [opportunities]);
  useEffect(() => localStorage.setItem("ac2_invites", JSON.stringify(invitations)), [invitations]);
  useEffect(() => localStorage.setItem("ac2_events", JSON.stringify(events)), [events]);
  useEffect(() => localStorage.setItem("ac2_workshops", JSON.stringify(workshops)), [workshops]);
  useEffect(() => localStorage.setItem("ac2_shortlist", JSON.stringify(shortlist)), [shortlist]);

  // ---- Alumni profiles are shared through Supabase ----
  const pushAlumniProfile = useCallback(async (p) => {
    const { error } = await supabase.from("alumni_profiles").upsert({ id: p.id, data: p });
    if (error) {
      console.error(error);
      toast("Could not save the alumni profile online.", "error");
    }
  }, [toast]);

  const pushStudentProfile = useCallback(async (p) => {
    const { error } = await supabase.from("student_profiles").upsert({ id: p.id, data: p });
    if (error) {
      console.error(error);
      toast("Could not save the student profile online.", "error");
    }
  }, [toast]);

  const userId = user?.id;
  const knownMessages = useRef(new Map());

  // Requests, chat and student profiles are re-read every few seconds
  const refresh = useCallback(async () => {
    const [reqs, ids, studs] = await Promise.all([
      supabase.from("requests").select("data").order("id", { ascending: false }),
      supabase.from("messages").select("mid:data->id"),
      supabase.from("student_profiles").select("id, data"),
    ]);
    if (reqs.data) setRequests(reqs.data.map((r) => r.data));
    if (studs.data) {
      const online = new Map(studs.data.map((r) => [r.id, r.data]));
      setStudents((prev) => [...prev.filter((x) => !online.has(x.id)), ...online.values()]);
    }
    if (ids.data) {
      // only download messages we don't have yet (photos and files can be large)
      const fresh = ids.data.map((r) => r.mid).filter((id) => !knownMessages.current.has(id));
      for (let i = 0; i < fresh.length; i += 50) {
        const res = await supabase.from("messages").select("data").in("id", fresh.slice(i, i + 50));
        if (res.error) console.error(res.error);
        res.data?.forEach((r) => knownMessages.current.set(r.data.id, r.data));
      }
      if (fresh.length) {
        // merge, so a message already on screen is never dropped
        setMessages((prev) => {
          const all = new Map(prev.map((m) => [m.id, m]));
          knownMessages.current.forEach((m, id) => all.set(id, m));
          return [...all.values()].sort((x, y) => x.time.localeCompare(y.time));
        });
      }
    } else {
      console.error(ids.error);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    const mine = load("ac2_students", []).find((x) => x.id === userId);
    if (mine) {
      supabase.from("student_profiles").select("id").eq("id", userId).then(({ data }) => {
        if (data && !data.length) pushStudentProfile(mine);
      });
    }
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => {
      clearInterval(timer);
      knownMessages.current.clear();
      setRequests([]);
      setMessages([]);
    };
  }, [userId, refresh, pushStudentProfile]);

  useEffect(() => {
    if (!userId) return;
    supabase.from("alumni_profiles").select("id, data").then(({ data, error }) => {
      if (error) return console.error(error);
      const online = new Map(data.map((r) => [r.id, r.data]));
      // upload this user's own profile if it only exists in this browser
      const mine = load("ac2_alumni", []).find((a) => a.id === userId);
      if (mine && !online.has(userId)) pushAlumniProfile(mine);
      setAlumni((prev) => [...prev.filter((a) => !online.has(a.id)), ...online.values()]);
    });
  }, [userId, pushAlumniProfile]);

  // "verified" follows the account status, so it is the same on every device
  const sharedAlumni = alumni.map((a) => {
    const acct = users.find((u) => u.id === a.id);
    return acct ? { ...a, verified: acct.status === "verified" } : a;
  });

  // ---- These functions are what the Flask API will replace later ----
  const saveStudentProfile = (p) => {
    upsert(setStudents, p);
    pushStudentProfile(p);
  };
  const saveAlumniProfile = (p) => {
    upsert(setAlumni, p);
    pushAlumniProfile(p);
  };
  const setAlumniVerified = (id, verified) =>
    setAlumni((prev) => prev.map((a) => (a.id === id ? { ...a, verified } : a)));

  const graduateStudent = useCallback((id, gradYearOverride, studentOverride) => {
    const student = studentOverride || students.find((s) => s.id === id);
    const acct = users.find((u) => u.id === id);
    if (!student && (!acct || acct.role !== "student")) {
      return { ok: false, error: "Student record not found." };
    }
    if (acct && acct.role !== "student") {
      return { ok: false, error: "This account is already converted." };
    }

    const built = buildAlumniFromStudent(student, acct, gradYearOverride);
    setAlumni((prev) => {
      const existing = prev.find((a) => a.id === id);
      if (existing) {
        return prev.map((a) => (a.id === id ? { ...built, ...a, verified: true, convertedFromStudent: true } : a));
      }
      return [...prev, built];
    });
    setStudents((prev) => prev.filter((s) => s.id !== id));
    convertUsersToAlumni([{ id, gradYear: built.gradYear }]);
    notifiedGradRef.current.add(id);
    if (id === user?.id) pushAlumniProfile(built);
    return { ok: true, alumnus: built };
  }, [students, users, user, convertUsersToAlumni, pushAlumniProfile]);

  // Automatically convert students whose expected graduation date has passed
  useEffect(() => {
    const studentById = new Map(students.map((s) => [s.id, s]));
    const alumniIds = new Set(alumni.map((a) => a.id));
    const userById = new Map(users.map((u) => [u.id, u]));

    const due = new Map();
    students.forEach((s) => {
      const acct = userById.get(s.id);
      if (acct && acct.role !== "student") return;
      const g = s.gradYear ?? acct?.gradYear;
      if (isDegreeComplete(g)) due.set(s.id, Number(g));
    });
    users.forEach((u) => {
      if (u.role !== "student" || due.has(u.id)) return;
      const s = studentById.get(u.id);
      const g = s?.gradYear ?? u.gradYear;
      if (isDegreeComplete(g)) due.set(u.id, Number(g));
    });

    if (due.size === 0) return;

    const newProfiles = [];
    const userEntries = [];
    due.forEach((gradYear, id) => {
      userEntries.push({ id, gradYear });
      if (!alumniIds.has(id)) {
        newProfiles.push(buildAlumniFromStudent(studentById.get(id), userById.get(id), gradYear));
      }
    });

    if (newProfiles.length > 0) {
      setAlumni((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const fresh = newProfiles.filter((a) => !existingIds.has(a.id));
        return fresh.length ? [...prev, ...fresh] : prev;
      });
    }
    setStudents((prev) => {
      const next = prev.filter((s) => !due.has(s.id));
      return next.length === prev.length ? prev : next;
    });
    convertUsersToAlumni(userEntries);

    if (user && due.has(user.id) && !notifiedGradRef.current.has(user.id)) {
      notifiedGradRef.current.add(user.id);
      toast("Congratulations on graduating! Your account has been converted to Alumni.");
    }
  }, [students, users, alumni, user, convertUsersToAlumni, toast]);

  const sendRequest = ({ studentId, alumniId, topic, purpose }) => {
    const dup = requests.find(
      (r) => r.studentId === studentId && r.alumniId === alumniId && (r.status === "pending" || r.status === "accepted")
    );
    if (dup) return { ok: false, error: "You already have an active request with this alumnus." };
    const req = {
      id: Date.now(), studentId, alumniId, topic, purpose,
      status: "pending", createdAt: today(), feedback: null,
    };
    setRequests((prev) => [req, ...prev]);
    supabase.from("requests").insert({ id: req.id, student_id: studentId, alumni_id: alumniId, data: req })
      .then(({ error }) => {
        if (!error) return;
        console.error(error);
        toast("The request could not be sent. Please try again.", "error");
        refresh();
      });
    return { ok: true };
  };

  const changeRequest = async (id, patch) => {
    const current = requests.find((r) => r.id === id);
    if (!current) return;
    const next = { ...current, ...patch };
    setRequests((prev) => prev.map((r) => (r.id === id ? next : r)));
    const { error } = await supabase.from("requests").update({ data: next }).eq("id", id);
    if (error) {
      console.error(error);
      toast("Could not update the request.", "error");
      refresh();
    }
  };

  // extra can carry details such as the hours spent when a request is completed
  const updateRequestStatus = (id, status, extra = {}) => changeRequest(id, { status, ...extra });

  // ---- Workshops: alumni propose, the HOD approves or rejects ----
  const addWorkshop = (w) =>
    setWorkshops((prev) => [
      { ...w, id: Date.now(), status: "pending", note: "", decidedBy: "", decidedAt: "", createdAt: today() },
      ...prev,
    ]);
  const updateWorkshop = (w) =>
    setWorkshops((prev) => prev.map((x) => (x.id === w.id ? { ...w, status: "pending", note: "", decidedBy: "", decidedAt: "" } : x)));
  const deleteWorkshop = (id) => setWorkshops((prev) => prev.filter((x) => x.id !== id));
  const decideWorkshop = (id, status, note, by) =>
    setWorkshops((prev) => prev.map((x) => (x.id === id ? { ...x, status, note, decidedBy: by, decidedAt: today() } : x)));

  const submitFeedback = (id, rating, comment) => changeRequest(id, { feedback: { rating, comment } });

  const sendMessage = async (requestId, senderId, text, image = "", file = null) => {
    const msg = { id: Date.now() + Math.random(), requestId, senderId, text, image, file, time: new Date().toISOString() };
    setMessages((prev) => [...prev, msg]);
    const { error } = await supabase.from("messages").insert({ id: msg.id, request_id: requestId, data: msg });
    if (error) {
      console.error(error);
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      toast(`Message not sent: ${error.message}`, "error");
    } else {
      knownMessages.current.set(msg.id, msg);
    }
  };

  const addOpportunity = (o) =>
    setOpportunities((prev) => [{ ...o, id: Date.now(), createdAt: today() }, ...prev]);
  const updateOpportunity = (o) =>
    setOpportunities((prev) => prev.map((x) => (x.id === o.id ? o : x)));
  const deleteOpportunity = (id) =>
    setOpportunities((prev) => prev.filter((x) => x.id !== id));

  // ---- Faculty events ----
  const addEvent = (data) => {
    const ev = { ...data, id: Date.now(), createdAt: today() };
    setEvents((prev) => [ev, ...prev]);
    return ev;
  };

  const updateEvent = (ev) => {
    setEvents((prev) => prev.map((e) => (e.id === ev.id ? ev : e)));
    // keep the event details copied on each invitation in sync
    setInvitations((prev) =>
      prev.map((v) => (v.eventId === ev.id ? { ...v, eventName: ev.name, eventDate: ev.date, venue: ev.venue } : v))
    );
  };

  const deleteEvent = (id) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setInvitations((prev) => prev.filter((v) => v.eventId !== id));
  };

  // ---- Faculty guest invitations ----
  const sendInvitations = ({ alumniIds, event, role, message, facultyId, facultyName }) => {
    const fresh = [];
    let skipped = 0;
    alumniIds.forEach((alumniId, i) => {
      const dup = invitations.some(
        (v) => v.alumniId === alumniId && v.eventId === event.id && v.status !== "declined"
      );
      if (dup) { skipped++; return; }
      fresh.push({
        id: Date.now() + i, facultyId, facultyName, alumniId,
        eventId: event.id, eventName: event.name, eventDate: event.date, venue: event.venue,
        role, message, status: "pending", createdAt: today(),
      });
    });
    if (fresh.length) setInvitations((prev) => [...fresh, ...prev]);
    return { sent: fresh.length, skipped };
  };

  const respondInvitation = (id, status) =>
    setInvitations((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));

  const withdrawInvitation = (id) =>
    setInvitations((prev) => prev.filter((v) => v.id !== id));

  // ---- Faculty shortlist ----
  const toggleShortlist = (facultyId, alumniId) =>
    setShortlist((prev) =>
      prev.some((s) => s.facultyId === facultyId && s.alumniId === alumniId)
        ? prev.filter((s) => !(s.facultyId === facultyId && s.alumniId === alumniId))
        : [{ facultyId, alumniId, note: "", addedAt: today() }, ...prev]
    );

  const setShortlistNote = (facultyId, alumniId, note) =>
    setShortlist((prev) =>
      prev.map((s) => (s.facultyId === facultyId && s.alumniId === alumniId ? { ...s, note } : s))
    );

  // graduated accounts no longer count as students
  const profiled = students.filter((x) => (users.find((u) => u.id === x.id)?.role ?? "student") === "student");
  // students who haven't filled a profile still need their name shown to others
  const sharedStudents = [
    ...profiled,
    ...users
      .filter((u) => u.role === "student" && u.id !== user?.id && !profiled.some((x) => x.id === u.id))
      .map((u) => ({ id: u.id, name: u.name, email: u.email, gradYear: u.gradYear, skills: [], interests: [] })),
  ];

  return (
    <DataContext.Provider
      value={{
        alumni: sharedAlumni, students: sharedStudents, requests, messages, opportunities, invitations, shortlist, events, workshops,
        saveStudentProfile, saveAlumniProfile, setAlumniVerified, graduateStudent,
        sendRequest, updateRequestStatus, submitFeedback, sendMessage,
        addOpportunity, updateOpportunity, deleteOpportunity,
        addWorkshop, updateWorkshop, deleteWorkshop, decideWorkshop,
        addEvent, updateEvent, deleteEvent,
        sendInvitations, respondInvitation, withdrawInvitation,
        toggleShortlist, setShortlistNote,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}