const norm = (arr = []) => arr.map((s) => s.trim().toLowerCase()).filter(Boolean);

export const DEFAULT_WEIGHTS = { skills: 40, industry: 25, experience: 15, availability: 20 };

// Scores one alumnus against one student profile. Returns { score (0-100), reasons[] }
export function computeMatch(student, alumnus, weights = DEFAULT_WEIGHTS) {
  const reasons = [];

  // 1. Skill and interest overlap
  const sTokens = [...new Set(norm([...(student.skills || []), ...(student.interests || [])]))];
  const aTokens = new Set(norm([...(alumnus.skills || []), ...(alumnus.expertise || [])]));
  const shared = sTokens.filter((t) => aTokens.has(t));
  const skillScore = sTokens.length ? Math.min(1, shared.length / Math.min(sTokens.length, 4)) : 0;
  if (shared.length) {
    reasons.push(`Shared: ${shared.slice(0, 3).map((t) => t.replace(/\b\w/g, (c) => c.toUpperCase())).join(", ")}`);
  }

  // 2. Industry / target role match
  const ind = (student.targetIndustry || "").toLowerCase();
  const roleWord = (student.targetRole || "").toLowerCase().split(" ")[0];
  let industryScore = 0;
  if (ind && ind === (alumnus.industry || "").toLowerCase()) {
    industryScore = 1;
    reasons.push("Same industry");
  } else if (roleWord && (alumnus.role || "").toLowerCase().includes(roleWord)) {
    industryScore = 0.6;
    reasons.push("Similar role");
  }

  // 3. Experience and academic background
  let expScore = 0;
  if (student.branch && student.branch === alumnus.branch) {
    expScore += 0.6;
    reasons.push("Same branch");
  }
  expScore += (alumnus.experience || 0) >= 2 ? 0.4 : 0.2;

  // 4. Availability
  const availScore = alumnus.availability === "available" ? 1 : alumnus.availability === "limited" ? 0.5 : 0;
  if (alumnus.availability === "available") reasons.push("Available now");

  const total = (weights.skills + weights.industry + weights.experience + weights.availability) || 1;
  const score = Math.round(
    ((skillScore * weights.skills + industryScore * weights.industry +
      expScore * weights.experience + availScore * weights.availability) / total) * 100
  );
  return { score, reasons };
}

export function rankAlumni(student, alumniList, weights = DEFAULT_WEIGHTS) {
  return alumniList
    .map((a) => ({ alumnus: a, ...computeMatch(student, a, weights) }))
    .sort((x, y) => y.score - x.score);
}