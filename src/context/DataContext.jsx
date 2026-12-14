import { createContext, useContext, useEffect, useState } from "react";
import { seedAlumni, seedStudents, seedRequests, seedMessages, seedOpportunities } from "../data/seedData";
import { seedInvitations } from "../data/faculty";
import { seedEvents, migrateInvitations } from "../data/events";
import { USE_MOCK_DATA } from "../data/config";
import { useToast } from "./ToastContext";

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
  const [requests, setRequests] = useState(() => load("ac2_requests", demo(seedRequests)));
  const [messages, setMessages] = useState(() => load("ac2_messages", demo(seedMessages)));
  const [opportunities, setOpportunities] = useState(() => load("ac2_opps", demo(seedOpportunities)));
  const [shortlist, setShortlist] = useState(() => load("ac2_shortlist", []));

  // Events and invitations are loaded together so older invitations get linked to an event
  const [boot] = useState(() =>
    migrateInvitations(load("ac2_events", demo(seedEvents)), load("ac2_invites", demo(seedInvitations)))
  );
  const [events, setEvents] = useState(boot.events);
  const [invitations, setInvitations] = useState(boot.invitations);

  useEffect(() => save("ac2_alumni", alumni), [alumni]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => save("ac2_students", students), [students]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => localStorage.setItem("ac2_requests", JSON.stringify(requests)), [requests]);
  useEffect(() => localStorage.setItem("ac2_messages", JSON.stringify(messages)), [messages]);
  useEffect(() => localStorage.setItem("ac2_opps", JSON.stringify(opportunities)), [opportunities]);
  useEffect(() => localStorage.setItem("ac2_invites", JSON.stringify(invitations)), [invitations]);
  useEffect(() => localStorage.setItem("ac2_events", JSON.stringify(events)), [events]);
  useEffect(() => localStorage.setItem("ac2_shortlist", JSON.stringify(shortlist)), [shortlist]);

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
        alumni, students, requests, messages, opportunities, invitations, shortlist, events,
        saveStudentProfile, saveAlumniProfile, setAlumniVerified,
        sendRequest, updateRequestStatus, submitFeedback, sendMessage,
        addOpportunity, updateOpportunity, deleteOpportunity,
        addEvent, updateEvent, deleteEvent,
        sendInvitations, respondInvitation, withdrawInvitation,
        toggleShortlist, setShortlistNote,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}