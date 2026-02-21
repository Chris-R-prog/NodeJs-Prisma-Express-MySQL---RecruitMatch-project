import { PrismaClient } from "../../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";

const prisma = new PrismaClient({ adapter });

export async function assignCandidate(req, res) {
  console.log("ASSIGN BODY:", req.body);

  const { candidateId, jobId } = req.body || {};

  if (!candidateId || !jobId) {
    return res.json({ success: false, error: "missing data" });
  }

  try {
    await prisma.assignment.deleteMany({
      where: { candidateId: parseInt(candidateId) },
    });

    await prisma.assignment.create({
      data: {
        candidateId: parseInt(candidateId),
        jobId: parseInt(jobId),
      },
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("ERREUR ASSIGN:", error);
    return res.json({ success: false });
  }
}

export async function unassignCandidate(req, res) {
  const { candidateId } = req.body;

  if (!candidateId) {
    return res.json({ success: false });
  }

  try {
    await prisma.assignment.deleteMany({
      where: { candidateId: parseInt(candidateId) },
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("UNASSIGN ERROR:", error);
    return res.json({ success: false });
  }
}
