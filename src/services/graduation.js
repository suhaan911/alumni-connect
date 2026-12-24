// Graduation occurs at the end of June each academic year.
// A student with gradYear = 2026 is considered graduated starting 1 July 2026.
export const GRADUATION_MONTH = 6;
export const GRADUATION_MONTH_NAME = "June";

const YEAR_OFFSETS = {
  "1st Year": 3,
  "2nd Year": 2,
  "3rd Year": 1,
  "4th Year": 0,
};

export const todayStr = () => new Date().toLocaleDateString("en-CA");

/**
 * Estimates expected graduation year from the student's current year of study.
 * In the second half of the calendar year (Jul-Dec), a 4th-year student graduates next June.
 */
export function suggestGradYear(yearLabel, refDate = new Date()) {
  const offset = YEAR_OFFSETS[yearLabel];
  if (offset === undefined) return refDate.getFullYear() + 1;
  const baseGradYear = refDate.getMonth() + 1 > GRADUATION_MONTH ? refDate.getFullYear() + 1 : refDate.getFullYear();
  return baseGradYear + offset;
}

/**
 * Returns true once the expected graduation month/year has passed.
 */
export function isDegreeComplete(gradYear, refDate = new Date()) {
  const g = Number(gradYear);
  if (!Number.isInteger(g) || g < 1990 || g > 2100) return false;
  const y = refDate.getFullYear();
  const m = refDate.getMonth() + 1;
  return y > g || (y === g && m > GRADUATION_MONTH);
}

/**
 * Builds a verified alumni profile from an existing student profile and/or user account,
 * carrying over skills, branch, bio, photo, LinkedIn link, and achievements.
 */
export function buildAlumniFromStudent(student, user, gradYearOverride) {
  const nowYear = new Date().getFullYear();
  const gradYear = Number(gradYearOverride || student?.gradYear || user?.gradYear || nowYear);

  return {
    id: student?.id ?? user.id,
    name: student?.name || user?.name || "Alumnus",
    company: "",
    role: "",
    industry: student?.targetIndustry || "",
    gradYear,
    branch: student?.branch || "",
    experience: 0,
    skills: [...(student?.skills || [])],
    expertise: [...(student?.interests || [])],
    topics: [],
    availability: "limited",
    guestAvailability: "limited",
    hoursPerWeek: 1,
    bio: student?.bio || "",
    photo: student?.photo || "",
    linkedinUrl: student?.linkedinUrl || "",
    achievements: [...(student?.achievements || [])],
    verified: true,
    convertedFromStudent: true,
    graduatedAt: todayStr(),
  };
}

/**
 * True when a converted alumnus still needs to fill in their core career details.
 */
export function hasIncompleteAlumniProfile(alumnus) {
  return !alumnus?.company?.trim() || !alumnus?.role?.trim() || !alumnus?.industry?.trim();
}
