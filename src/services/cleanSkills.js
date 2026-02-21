export function cleanSkills(skills) {
  if (!skills) return null;
  const cleaned = skills
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0);

  const unique = [...new Set(cleaned)];

  return unique.join(",");
}
