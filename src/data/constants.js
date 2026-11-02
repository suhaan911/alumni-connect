export const INDUSTRIES = ["Software", "Data Science", "Core Engineering", "Finance", "Higher Studies", "Entrepreneurship"];
export const BRANCHES = ["AI & Data Science", "Computer Science", "Electronics", "Mechanical", "Civil"];
export const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
export const AVAILABILITY = { available: "Available", limited: "Limited", unavailable: "Not available" };

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const OPP_TYPES = { internship: "Internship", job: "Job", referral: "Referral", event: "Event" };

// Days from today until the deadline (negative = already closed)
export const daysLeft = (d) => Math.ceil((new Date(d + "T23:59:59") - new Date()) / 86400000);

// Skills of an opportunity that overlap with a student's skills/interests
export const matchingSkills = (opp, profile) => {
  if (!profile) return [];
  const mine = new Set([...(profile.skills || []), ...(profile.interests || [])].map((s) => s.trim().toLowerCase()));
  return (opp.skills || []).filter((s) => mine.has(s.trim().toLowerCase()));
};