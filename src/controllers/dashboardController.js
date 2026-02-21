import { PrismaClient } from "../../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";
import { computeScore } from "../services/score.js";

const prisma = new PrismaClient({ adapter });

export async function getDashboard(req, res) {
  const jobs = await prisma.job.findMany({
    where: { companyId: req.session.companyId },
    include: {
      assignments: {
        include: { candidate: true },
      },
    },
  });

  const freeCandidates = await prisma.candidate.findMany({
    where: { companyId: req.session.companyId, assignment: null },
  });

  // 🔹 CANDIDATS NON ASSIGNÉS → meilleur poste
  for (const candidate of freeCandidates) {
    let bestScore = 0;
    let bestJobTitle = null;
    let bestJobReference = null;

    for (const job of jobs) {
      const score = computeScore(candidate, job);

      if (score > bestScore) {
        bestScore = score;
        bestJobTitle = job.title;
        bestJobReference = job.reference;
      }
    }

    candidate.bestScore = bestScore;
    candidate.bestJobTitle = bestJobTitle;
    candidate.bestJobReference = bestJobReference;

    if (bestScore === 0) candidate.matchColor = "red";
    else if (bestScore < 3) candidate.matchColor = "orange";
    else candidate.matchColor = "green";
  }

  // 🔹 SCORE PAR POSTE
  for (const job of jobs) {
    let goodMatches = 0;

    for (const assignment of job.assignments) {
      const assignedCandidate = assignment.candidate;

      const score = computeScore(assignedCandidate, job);
      assignment.candidate.score = score;

      if (score >= 3) {
        goodMatches++;
      }
    }

    job.matchCount = goodMatches;

    if (goodMatches === 0) job.matchColor = "red";
    else if (goodMatches < 3) job.matchColor = "orange";
    else job.matchColor = "green";
  }

  res.render("pages/dashboard.twig", {
    jobs,
    candidates: freeCandidates,
  });
}
