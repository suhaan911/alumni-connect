// Classification groups used by the faculty dashboard.
// Change classifyAlumni() if your college uses different categories.
export const CLASSES = {
  entrepreneur: { label: "Entrepreneur", short: "Entrepreneur", tone: "event", color: "#ec4899" },
  industry: { label: "Industry Leader", short: "Industry", tone: "job", color: "#6366f1" },
  research: { label: "Researcher / Academia", short: "Research", tone: "internship", color: "#0ea5e9" },
  rising: { label: "Rising Professional", short: "Rising", tone: "referral", color: "#f59e0b" },
};

export function classifyAlumni(a) {
  if (a.industry === "Entrepreneurship") return "entrepreneur";
  const expertise = (a.expertise || []).join(" ").toLowerCase();
  if (a.industry === "Higher Studies" || expertise.includes("research")) return "research";
  if ((a.experience || 0) >= 4) return "industry";
  return "rising";
}

// Guest availability falls back to mentoring availability if not set
export const guestStatus = (a) => a.guestAvailability || a.availability || "limited";

export const GUEST_LABELS = {
  available: "Open to invitations",
  limited: "Limited availability",
  unavailable: "Not available",
};

export const GUEST_ROLES = ["Chief Guest", "Guest of Honour", "Keynote Speaker", "Panelist", "Workshop Speaker"];

export const seedInvitations = [
  { id: 1, facultyId: 5, facultyName: "Prof. Meera Kulkarni", alumniId: 101, eventName: "Tech Fest 2026 Inauguration", eventDate: "2026-12-12", venue: "Main Auditorium", role: "Chief Guest", message: "We would be honoured to have you inaugurate our annual tech fest.", status: "pending", createdAt: "2026-11-20" },
  { id: 2, facultyId: 5, facultyName: "Prof. Meera Kulkarni", alumniId: 107, eventName: "E-Cell Startup Talk", eventDate: "2026-12-05", venue: "Seminar Hall", role: "Keynote Speaker", message: "Our students would love to hear your startup journey.", status: "accepted", createdAt: "2026-11-15" },
  { id: 3, facultyId: 5, facultyName: "Prof. Meera Kulkarni", alumniId: 105, eventName: "Finance Careers Panel", eventDate: "2026-12-18", venue: "Conference Room", role: "Panelist", message: "A short panel on finance careers for engineers.", status: "declined", createdAt: "2026-11-12" },
  { id: 4, facultyId: 5, facultyName: "Prof. Meera Kulkarni", alumniId: 2, eventName: "AI & DS Department Day", eventDate: "2026-12-20", venue: "Main Auditorium", role: "Guest of Honour", message: "Your work in data science would inspire our final-year students.", status: "pending", createdAt: "2026-11-24" },
];