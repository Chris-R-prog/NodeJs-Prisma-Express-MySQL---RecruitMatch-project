export function generateReferenceBase(title) {
  const words = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, "")
    .split(" ")
    .filter(Boolean);

  const part1 = (words[0] || "JOB").slice(0, 3);
  const part2 = (words[1] || "XXX").slice(0, 3);

  return `${part1}-${part2}`;
}
