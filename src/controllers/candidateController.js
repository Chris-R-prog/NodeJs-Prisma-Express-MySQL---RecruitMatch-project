import { PrismaClient } from "../../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";
import { hashPasswordExtension } from "../../prisma/extensions/hashPasswordExtension.js";
import { cleanSkills } from "../services/cleanSkills.js";
import bcrypt from "bcrypt";

const prisma = new PrismaClient({ adapter }).$extends(hashPasswordExtension);

// FONCTIONS GET//

export async function getCandidates(req, res) {
  try {
    const candidates = await prisma.candidate.findMany({
      where: { companyId: req.session.companyId },
    });

    res.render("pages/candidate/candidates.twig", {
      candidates,
      success: req.query.success,
    });
  } catch (error) {
    console.error(error);
    return res.render("pages/candidate/candidates.twig", {
      error: "Erreur dans l'affichage de la liste de candidats",
    });
  }
}

export async function getCandidateById(req, res) {
  const id = parseInt(req.params.id);
  if (!id) {
    return res.redirect("/candidate");
  }
  try {
    const candidate = await prisma.candidate.findUnique({
      where: { companyId: req.session.companyId, id: parseInt(req.params.id) },
    });

    if (!candidate) {
      return res.redirect("/candidate");
    }

    res.render("pages/candidate/candidate.twig", {
      candidate,
    });
  } catch (error) {
    console.error(error);
    return res.render("pages/candidate/candidates.twig", {
      error: "Erreur dans l'affichage du candidat",
    });
  }
}

export async function getNewCandidate(req, res) {
  res.render("pages/candidate/newCandidates.twig");
}

export async function getUpdateCandidate(req, res) {
  const id = parseInt(req.params.id);

  const candidate = await prisma.candidate.findFirst({
    where: {
      id,
      companyId: req.session.companyId,
    },
  });

  if (!candidate) {
    return res.redirect("/candidate");
  }

  res.render("pages/candidate/updateCandidate.twig", {
    candidate,
  });
}

export async function postNewCandidate(req, res) {
  const {
    lastName,
    firstName,
    gender,
    email,
    age,
    city,
    skills,
    password,
    confirmPassword,
  } = req.body;

  const avatarPath = req.file ? `/uploads/${req.file.filename}` : null;

  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
  const nameRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,40}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const skillsRegex = /^[a-zA-ZÀ-ÿ0-9\s,\-]{2,200}$/;
  const cityRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,60}$/;

  const cleanedSkills = cleanSkills(skills);

  if (!nameRegex.test(lastName) || !nameRegex.test(firstName)) {
    return res.render("pages/candidate/newCandidates.twig", {
      error: "Nom ou prénom invalide",
      formData: req.body,
    });
  }

  if (!emailRegex.test(email)) {
    return res.render("pages/candidate/newCandidates.twig", {
      error: "Email invalide",
      formData: req.body,
    });
  }

  if (age && (isNaN(age) || age < 18 || age > 70)) {
    return res.render("pages/candidate/newCandidates.twig", {
      error: "Âge invalide (18-70)",
      formData: req.body,
    });
  }

  if (skills && !skillsRegex.test(skills)) {
    return res.render("pages/candidate/newCandidates.twig", {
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

  if (password !== confirmPassword) {
    return res.render("pages/candidate/newCandidates.twig", {
      error: "Les mots de passe ne correspondent pas",
      formData: req.body,
    });
  }

  if (!password || password.length === 0) {
    return res.render("pages/candidates.twig", {
      error: "Le mot de passe est obligatoire",
      formData: req.body,
    });
  }

  if (!passwordRegex.test(password)) {
    return res.render("pages/candidate/candidates.twig", {
      error: "Mot de passe trop faible",
      formData: req.body,
    });
  }

  try {
    const hash = password ? await bcrypt.hash(password, 10) : null;

    await prisma.candidate.create({
      data: {
        lastName,
        firstName,
        gender,
        email,
        age: age ? parseInt(age) : null,
        skills: cleanedSkills,
        city,
        password,
        avatar: avatarPath,
        companyId: req.session.companyId,
      },
    });

    return res.redirect("/candidate?success=created");
  } catch (error) {
    console.error(error);

    if (error.code === "P2002") {
      return res.render("pages/candidate/newCandidates.twig", {
        error: "Un candidat avec cet email existe déjà",
        formData: req.body,
      });
    }

    return res.render("pages/candidate/newCandidates.twig", {
      error: "Erreur serveur",
      formData: req.body,
    });
  }
}

export async function postDeleteCandidate(req, res) {
  try {
    await prisma.candidate.delete({
      where: {
        id: parseInt(req.params.id),
        companyId: req.session.companyId,
      },
    });
    res.redirect("/candidate");
  } catch (error) {
    console.error(error);
    return res.render("pages/candidate/candidates.twig", {
      error: "Erreur lors de la suppression du profil du candidat.",
    });
  }
}

export async function postUpdateCandidate(req, res) {
  try {
    const id = parseInt(req.params.id);

    const { lastName, firstName, gender, email, age, skills, city, password } =
      req.body;

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
    const nameRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,40}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const skillsRegex = /^[a-zA-ZÀ-ÿ0-9\s,\-]{2,200}$/;
    const cityRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,60}$/;

    const cleanedSkills = cleanSkills(skills);
    const avatarPath = req.file ? `/uploads/${req.file.filename}` : undefined;

    // validations
    if (!nameRegex.test(lastName) || !nameRegex.test(firstName)) {
      return res.render("pages/candidate/updateCandidate.twig", {
        error: "Nom ou prénom invalide",
        formData: req.body,
      });
    }

    if (!emailRegex.test(email)) {
      return res.render("pages/candidate/updateCandidate.twig", {
        error: "Email invalide",
        formData: req.body,
      });
    }

    if (age && (isNaN(age) || age < 18 || age > 70)) {
      return res.render("pages/candidate/updateCandidate.twig", {
        error: "Âge invalide (18-70)",
        formData: req.body,
      });
    }

    if (skills && !skillsRegex.test(skills)) {
      return res.render("pages/candidate/updateCandidate.twig", {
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

    if (password && !passwordRegex.test(password)) {
      return res.render("pages/candidate/updateCandidate.twig", {
        error: "Mot de passe trop faible",
        formData: req.body,
      });
    }

    // objet update
    let dataToUpdate = {
      lastName,
      firstName,
      gender,
      email,
      age: age ? parseInt(age) : null,
      skills: cleanedSkills,
      city,
    };

    if (avatarPath) {
      dataToUpdate.avatar = avatarPath;
    }

    // password seulement si rempli
    if (password && password.length > 0) {
      dataToUpdate.password = password;
      // extension Prisma va hasher
    }

    await prisma.candidate.updateMany({
      where: {
        id,
        companyId: req.session.companyId,
      },
      data: dataToUpdate,
    });

    res.redirect("/candidate");
  } catch (error) {
    console.error(error);
    res.render("pages/candidate/candidates.twig", {
      error: "Erreur lors de la modification du profil candidat",
    });
  }
}
