export const seedEvents = [
  { id: 1, facultyId: 5, facultyName: "Prof. Meera Kulkarni", name: "Tech Fest 2026 Inauguration", date: "2026-12-12", venue: "Main Auditorium", description: "Opening ceremony of the annual tech fest with the chief guest address and prize announcements.", createdAt: "2026-11-18" },
  { id: 2, facultyId: 5, facultyName: "Prof. Meera Kulkarni", name: "E-Cell Startup Talk", date: "2026-12-05", venue: "Seminar Hall", description: "A talk on turning an idea into a startup, followed by a student Q&A.", createdAt: "2026-11-14" },
  { id: 3, facultyId: 5, facultyName: "Prof. Meera Kulkarni", name: "Finance Careers Panel", date: "2026-12-18", venue: "Conference Room", description: "Panel discussion on finance careers for engineering students.", createdAt: "2026-11-10" },
  { id: 4, facultyId: 5, facultyName: "Prof. Meera Kulkarni", name: "AI & DS Department Day", date: "2026-12-20", venue: "Main Auditorium", description: "Annual department day celebration with guest addresses and student showcases.", createdAt: "2026-11-22" },
];

// Links older invitations (saved before events existed) to an event.
// Creates the event if none matches by name and date.
export function migrateInvitations(events, invitations) {
  const evs = [...events];
  const invs = invitations.map((v, i) => {
    if (v.eventId) return v;
    let ev = evs.find((e) => e.name.toLowerCase() === v.eventName.toLowerCase() && e.date === v.eventDate);
    if (!ev) {
      ev = {
        id: Date.now() + i, facultyId: v.facultyId, facultyName: v.facultyName, name: v.eventName,
        date: v.eventDate, venue: v.venue, description: "", createdAt: v.createdAt,
      };
      evs.push(ev);
    }
    return { ...v, eventId: ev.id };
  });
  return { events: evs, invitations: invs };
}