import { createContext, useContext, useEffect, useRef, useState } from "react";
import { seedAlumni, seedStudents, seedRequests, seedMessages, seedOpportunities } from "../data/seedData";
import { seedInvitations } from "../data/faculty";
import { seedEvents, migrateInvitations } from "../data/events";
import { seedAchievements } from "../data/achievements";
import { useToast } from "./ToastContext";

const DataContext = createContext(null);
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
  const lastWarn = useRef(0);

  const [alumni, setAlumni] = useState(() => load("ac2_alumni", seedAlumni));
  const [students, setStudents] = useState(() => load("ac2_students", seedStudents));
  const [requests, setRequests] = useState(() => load("ac2_requests", seedRequests));
  const [messages, setMessages] = useState(() => load("ac2_messages", seedMessages));
  const [opportunities, setOpportunities] = useState(() => load("ac2_opps", seedOpportunities));
  const [shortlist, setShortlist] = useState(() => load("ac2_shortlist", []));
  const [achievements, setAchievements] = useState(() => load("ac2_achievements", seedAchievements));

  // Events and invitations are loaded together so older invitations get linked to an event
  const [boot] = useState(() =>
    migrateInvitations(load("ac2_events", seedEvents), load("ac2_invites", seedInvitations))
  );
  const [events, setEvents] = useState(boot.events);
  const [invitations, setInvitations] = useState(boot.invitations);

  // Saves to the browser; images can fill the storage, so warn (at most once every few seconds) instead of crashing
  const persist = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      if (Date.now() - lastWarn.current > 4000) {
        lastWarn.current = Date.now();
        toast("Browser storage is full. Remove some images and try again.", "error");
      }
    }
  };

  useEffect(() => persist("ac2_alumni", alumni), [alumni]);
  useEffect(() => persist("ac2_students", students), [students]);
  useEffect(() => persist("ac2_requests", requests), [requests]);
  useEffect(() => persist("ac2_messages", messages), [messages]);
  useEffect(() => persist("ac2_opps", opportunities), [opportunities]);
  useEffect(() => persist("ac2_invites", invitations), [invitations]);
  useEffect(() => persist("ac2_events", events), [events]);
  useEffect(() => persist("ac2_shortlist", shortlist), [shortlist]);
  useEffect(() => persist("ac2_achievements", achievements), [achievements]);

  // ---- These functions are what the Flask API will replace later ----
  const saveStudentProfile = (p) => upsert(setStudents, p);
  const saveAlumniProfile = (p) => upsert(setAlumni, p);
  const setAlumniVerified = (id, verified) =>
    setAlumni((prev) => prev.map((a) => (a.id === id ? { ...a, verified } : a)));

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
    return { ok: true };
  };

  const updateRequestStatus = (id, status) =>
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));

  const submitFeedback = (id, rating, comment) =>
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, feedback: { rating, comment } } : r)));

  const sendMessage = (requestId, senderId, text) =>
    setMessages((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), requestId, senderId, text, time: new Date().toISOString() },
    ]);

  const addOpportunity = (o) =>
    setOpportunities((prev) => [{ ...o, id: Date.now(), createdAt: today() }, ...prev]);
  const updateOpportunity = (o) =>
    setOpportunities((prev) => prev.map((x) => (x.id === o.id ? o : x)));
  const deleteOpportunity = (id) =>
    setOpportunities((prev) => prev.filter((x) => x.id !== id));

  // ---- Alumni achievements (profile posts and certificates) ----
  const addAchievement = (a) =>
    setAchievements((prev) => [{ ...a, id: Date.now(), createdAt: today() }, ...prev]);
  const updateAchievement = (a) =>
    setAchievements((prev) => prev.map((x) => (x.id === a.id ? a : x)));
  const deleteAchievement = (id) =>
    setAchievements((prev) => prev.filter((x) => x.id !== id));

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

  return (
    <DataContext.Provider
      value={{
        alumni, students, requests, messages, opportunities, invitations, shortlist, events, achievements,
        saveStudentProfile, saveAlumniProfile, setAlumniVerified,
        sendRequest, updateRequestStatus, submitFeedback, sendMessage,
        addOpportunity, updateOpportunity, deleteOpportunity,
        addAchievement, updateAchievement, deleteAchievement,
        addEvent, updateEvent, deleteEvent,
        sendInvitations, respondInvitation, withdrawInvitation,
        toggleShortlist, setShortlistNote,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
