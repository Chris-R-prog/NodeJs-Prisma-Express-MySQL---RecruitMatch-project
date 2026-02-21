import { PrismaClient } from "../../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";
import { cleanSkills } from "../services/cleanSkills.js";
import { generateReferenceBase } from "../../src/services/generateReference.js";

const prisma = new PrismaClient({ adapter });

// FONCTIONS GET//

export async function getJobs(req, res) {
  try {
    const jobs = await prisma.job.findMany({
      where: { companyId: req.session.companyId },
    });

    res.render("pages/job/jobs.twig", {
      jobs,
      success: req.query.success,
    });
  } catch (error) {
    console.error(error);
    return res.render("pages/job/jobs.twig", {
      error: "Erreur dans l'affichage de la liste de postes",
    });
  }
}

export async function getJobById(req, res) {
  const id = parseInt(req.params.id);
  if (!id) {
    return res.redirect("/job");
  }

  try {
    const job = await prisma.job.findUnique({
      where: { companyId: req.session.companyId, id: parseInt(req.params.id) },
    });

    if (!job) {
      return res.redirect("/job");
    }

    res.render("pages/post/job.twig", {
      job,
    });
  } catch (error) {
    console.error(error);
    return res.render("pages/job/jobs.twig", {
      error: "Erreur dans l'affichage du poste",
    });
  }
}

export async function getNewJob(req, res) {
  res.render("pages/job/newjobs.twig");
}

export async function getUpdateJob(req, res) {
  const id = parseInt(req.params.id);

  const job = await prisma.job.findFirst({
    where: {
      id,
      companyId: req.session.companyId,
    },
  });

  if (!job) {
    return res.redirect("/job");
  }

  res.render("pages/job/updateJob.twig", {
    job,
  });
}

// FONCTIONS POST //

export async function postNewJob(req, res) {
  const { title, description, skills, city } = req.body;

  const titleRegex = /^[a-zA-ZÀ-ÿ0-9\s\-']{3,80}$/;
  const cityRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,60}$/;
  const skillsRegex = /^[a-zA-ZÀ-ÿ0-9\s,\-]{2,200}$/;

  const cleanedSkills = cleanSkills(skills);

  if (!title || !titleRegex.test(title)) {
    return res.render("pages/job/newJobs.twig", {
      error: "Titre invalide",
      formData: req.body,
    });
  }

  if (description && description.length > 500) {
    return res.render("pages/job/newJobs.twig", {
      error: "La description est trop longue : plus de 500 caractères",
      formData: req.body,
    });
  }

  if (skills && !skillsRegex.test(skills)) {
    return res.render("pages/job/newjobs.twig", {
      error: "Compétences invalides",
      formData: req.body,
    });
  }

  if (city && !cityRegex.test(city)) {
    return res.render("pages/job/newJobs.twig", {
      error: "le nom de la ville n'est pas valide",
      formData: req.body,
    });
  }

  try {
    //création du job avec une référence temporaire
    const job = await prisma.job.create({
      data: {
        title,
        description,
        reference: `TEMP-${Date.now()}`,
        skills: cleanedSkills,
        city,
        companyId: req.session.companyId,
      },
    });

    const base = generateReferenceBase(title);
    const idPart = String(job.id).padStart(4, "0");

    const finalReference = `${base}-${idPart}`;

    //insertion définitive avec la bonne référence
    await prisma.job.update({
      where: { id: job.id },
      data: { reference: finalReference },
    });

    return res.redirect("job?success=created");
  } catch (error) {
    console.error(error);

    if (error.code === "P2002") {
      return res.render("pages/job/newjobs.twig", {
        error: "Un poste avec cette référence existe déjà",
        formData: req.body,
      });
    }

    return res.render("pages/job/newjobs.twig", {
      error: "Erreur serveur",
      formData: req.body,
    });
  }
}

export async function postDeleteJob(req, res) {
  try {
    await prisma.job.delete({
      where: {
        id: parseInt(req.params.id),
        companyId: req.session.companyId,
      },
    });
    res.redirect("/job");
  } catch (error) {
    console.error(error);
    return res.render("pages/job/jobs.twig", {
      error: "Erreur lors de la suppression du profil du candidat.",
    });
  }
}

export async function postUpdateJob(req, res) {
  try {
    const id = parseInt(req.params.id);

    const { title, description, skills, city } = req.body;

    const titleRegex = /^[a-zA-ZÀ-ÿ0-9\s\-']{3,80}$/;
    const cityRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,60}$/;
    const skillsRegex = /^[a-zA-ZÀ-ÿ0-9\s,\-]{2,200}$/;

    const cleanedSkills = cleanSkills(skills);

    if (!title || !titleRegex.test(title)) {
      return res.render("pages/jobs/updateJob.twig", {
        error: "Titre invalide",
        formData: req.body,
      });
    }

    if (description && description.length > 500) {
      return res.render("pages/jobs/updateJob.twig", {
        error: "La description est trop longue : plus de 500 caractères",
        formData: req.body,
      });
    }

    if (skills && !skillsRegex.test(skills)) {
      return res.render("pages/job/updatejob.twig", {
        error: "Compétences invalides",
        formData: req.body,
      });
    }

    if (city && !cityRegex.test(city)) {
      return res.render("pages/jobs/updateJob.twig", {
        error: "le nom de la ville n'est pas valide",
        formData: req.body,
      });
    }

    let dataToUpdate = {
      title,
      city,
      skills: cleanedSkills,
    };

    if (description && description.length > 0) {
      dataToUpdate.description = description;
    }

    dataToUpdate = await prisma.job.updateMany({
      where: {
        id,
        companyId: req.session.companyId,
      },
      data: dataToUpdate,
    });

    res.redirect("/job");
  } catch (error) {
    console.error(error);
    res.render("pages/job/updateJob.twig", {
      error: "Erreur lors de la modification du profil candidat",
    });
  }
}
