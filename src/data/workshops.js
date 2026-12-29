export const WORKSHOP_STATUS = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
export const WORKSHOP_BADGE = { pending: "badge-pending", approved: "badge-accepted", rejected: "badge-declined" };
export const WORKSHOP_MODES = ["On campus", "Online"];

export const seedWorkshops = [
  { id: 1, alumniId: 2, alumniName: "Priya Nayak", title: "Resume and LinkedIn Workshop", description: "How to build a one-page resume and a LinkedIn profile that recruiters notice.", date: "2026-11-20", hours: 2, mode: "On campus", expected: 60, status: "approved", note: "", decidedBy: "Dr. Ramesh Bhat", decidedAt: "2026-11-12", createdAt: "2026-11-08" },
  { id: 2, alumniId: 103, alumniName: "Karthik Bhat", title: "Introduction to NLP", description: "A hands-on session on text processing and a first language model project.", date: "2026-12-10", hours: 3, mode: "Online", expected: 80, status: "approved", note: "", decidedBy: "Dr. Ramesh Bhat", decidedAt: "2026-12-01", createdAt: "2026-11-27" },
  { id: 3, alumniId: 102, alumniName: "Ananya Rao", title: "DSA for Internships", description: "Which data structures and patterns matter most for internship interviews, with practice problems.", date: "2027-01-10", hours: 2.5, mode: "On campus", expected: 70, status: "approved", note: "", decidedBy: "Dr. Ramesh Bhat", decidedAt: "2026-12-20", createdAt: "2026-12-15" },
  { id: 4, alumniId: 2, alumniName: "Priya Nayak", title: "Machine Learning Project Showcase", description: "Students present ML mini projects and get feedback on how to make them portfolio ready.", date: "2027-01-15", hours: 2, mode: "On campus", expected: 50, status: "pending", note: "", decidedBy: "", decidedAt: "", createdAt: "2026-12-22" },
  { id: 5, alumniId: 110, alumniName: "Shruthi Kamath", title: "Power BI Hands-on", description: "Build a sales dashboard from raw data in Power BI, step by step.", date: "2027-01-22", hours: 3, mode: "Online", expected: 45, status: "pending", note: "", decidedBy: "", decidedAt: "", createdAt: "2026-12-26" },
  { id: 6, alumniId: 107, alumniName: "Varun Acharya", title: "Startup Pitch Basics", description: "How to structure and deliver a five-minute startup pitch.", date: "2026-12-01", hours: 2, mode: "On campus", expected: 40, status: "rejected", note: "Clashes with the exam week. Please propose a date in January.", decidedBy: "Dr. Ramesh Bhat", decidedAt: "2026-11-25", createdAt: "2026-11-22" },
];

const today = () => new Date().toLocaleDateString("en-CA");
export const isConducted = (w) => w.status === "approved" && w.date <= today();
export const isUpcoming = (w) => w.status === "approved" && w.date > today();

// Mentoring hours default to 1 for sessions completed before hours were recorded
export const sessionHours = (r) => (typeof r.hours === "number" ? r.hours : 1);

// Numbers the HOD sees for each alumnus
export function alumniStats(a, requests, workshops) {
  const mine = requests.filter((r) => r.alumniId === a.id);
  const done = mine.filter((r) => r.status === "completed");
  const worked = mine.filter((r) => r.status === "accepted" || r.status === "completed");
  const ratings = done.map((r) => r.feedback?.rating).filter(Boolean);
  const ws = workshops.filter((w) => w.alumniId === a.id);
  const mentoringHours = done.reduce((n, r) => n + sessionHours(r), 0);
  const workshopHours = ws.filter(isConducted).reduce((n, w) => n + Number(w.hours || 0), 0);
  return {
    mentoringHours,
    workshopHours,
    totalHours: mentoringHours + workshopHours,
    students: new Set(worked.map((r) => r.studentId)).size,
    sessions: done.length,
    active: mine.filter((r) => r.status === "accepted").length,
    pendingReq: mine.filter((r) => r.status === "pending").length,
    workshops: ws.filter(isConducted).length,
    upcoming: ws.filter(isUpcoming).length,
    rating: ratings.length ? ratings.reduce((x, y) => x + y, 0) / ratings.length : 0,
  };
}

export const fmtHours = (h) => (Number.isInteger(h) ? String(h) : h.toFixed(1));
