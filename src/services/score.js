// Calcul du nombre de compétences communes

export function countMatchingSkills(candidateSkills, jobSkills) {
  if (!candidateSkills || !jobSkills) return 0;

  const c = candidateSkills.split(",");
  const j = jobSkills.split(",");

  return c.filter((skill) => j.includes(skill)).length;
}

// Calcul de la distance
export function distanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lat2) return 999;

  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

//Calcul du score global
export function computeScore(candidate, job) {
  let score = 0;

  // compétences
  score += countMatchingSkills(candidate.skills, job.skills);

  // distance
  const d = distanceKm(
    candidate.latitude,
    candidate.longitude,
    job.latitude,
    job.longitude,
  );

  if (d < 25) score += 2;
  else if (d < 40) score += 1;

  return score;
}
