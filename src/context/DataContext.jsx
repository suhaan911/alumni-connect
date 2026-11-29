import { createContext, useContext, useEffect, useState } from "react";
import { seedAlumni, seedStudents, seedRequests, seedMessages, seedOpportunities } from "../data/seedData";
import { seedInvitations } from "../data/faculty";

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
  const [alumni, setAlumni] = useState(() => load("ac2_alumni", seedAlumni));
  const [students, setStudents] = useState(() => load("ac2_students", seedStudents));
  const [requests, setRequests] = useState(() => load("ac2_requests", seedRequests));
  const [messages, setMessages] = useState(() => load("ac2_messages", seedMessages));
  const [opportunities, setOpportunities] = useState(() => load("ac2_opps", seedOpportunities));
  const [invitations, setInvitations] = useState(() => load("ac2_invites", seedInvitations));
  const [shortlist, setShortlist] = useState(() => load("ac2_shortlist", []));

  useEffect(() => localStorage.setItem("ac2_alumni", JSON.stringify(alumni)), [alumni]);
  useEffect(() => localStorage.setItem("ac2_students", JSON.stringify(students)), [students]);
  useEffect(() => localStorage.setItem("ac2_requests", JSON.stringify(requests)), [requests]);
  useEffect(() => localStorage.setItem("ac2_messages", JSON.stringify(messages)), [messages]);
  useEffect(() => localStorage.setItem("ac2_opps", JSON.stringify(opportunities)), [opportunities]);
  useEffect(() => localStorage.setItem("ac2_invites", JSON.stringify(invitations)), [invitations]);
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

  // ---- Faculty guest invitations ----
  const sendInvitations = ({ alumniIds, ...details }) => {
    const fresh = [];
    let skipped = 0;
    alumniIds.forEach((alumniId, i) => {
      const dup = invitations.some(
        (v) =>
          v.alumniId === alumniId &&
          v.eventName.toLowerCase() === details.eventName.toLowerCase() &&
          v.eventDate === details.eventDate &&
          v.status !== "declined"
      );
      if (dup) { skipped++; return; }
      fresh.push({ ...details, alumniId, id: Date.now() + i, status: "pending", createdAt: today() });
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
        alumni, students, requests, messages, opportunities, invitations, shortlist,
        saveStudentProfile, saveAlumniProfile, setAlumniVerified,
        sendRequest, updateRequestStatus, submitFeedback, sendMessage,
        addOpportunity, updateOpportunity, deleteOpportunity,
        sendInvitations, respondInvitation, withdrawInvitation,
        toggleShortlist, setShortlistNote,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}