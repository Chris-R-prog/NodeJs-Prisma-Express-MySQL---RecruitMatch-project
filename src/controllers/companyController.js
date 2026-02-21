import { PrismaClient } from "../../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";
import { hashPasswordExtension } from "../../prisma/extensions/hashPasswordExtension.js";
import bcrypt from "bcrypt";
const prisma = new PrismaClient({ adapter }).$extends(hashPasswordExtension);

export async function home(req, res) {
  res.render("pages/auth/index.twig");
}

export async function getRegister(req, res) {
  res.render("pages/auth/register.twig");
}

export async function getLogin(req, res) {
  res.render("pages/auth/loginCompany.twig");
}

export async function postRegister(req, res) {
  const { companyName, firstName, lastName, siret, password, confirmPassword } =
    req.body;

  const companyNameRegex = /^[a-zA-ZÀ-ÿ0-9\s\-']{2,60}$/;
  const siretRegex = /^[0-9]{14}$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
  const nameRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,40}$/;

  if (password !== confirmPassword) {
    return res.render("pages/auth/register.twig", {
      error: "Les mots de passe ne sont pas identiques",
      formData: req.body,
    });
  }

  if (!companyNameRegex.test(companyName)) {
    return res.render("pages/auth/register.twig", {
      error: "Le nom de la société doit comprendre entre 2 et 60 caractères",
      formData: req.body,
    });
  }

  if (!siretRegex.test(siret)) {
    return res.render("pages/auth/register.twig", {
      error: "Le siret ne peut contenir que 14 chiffres",
      formData: req.body,
    });
  }

  if (!passwordRegex.test(password)) {
    return res.render("pages/auth/register.twig", {
      error:
        "Le mot de passe doit contenir au minimum 6 caractères et au moins une lettre et un chiffre",
      formData: req.body,
    });
  }

  if (!nameRegex.test(lastName)) {
    return res.render("pages/auth/register.twig", {
      error:
        "Le nom doit contenir entre 2 et 40 caractères et ne contenir que des caractères valides",
      formData: req.body,
    });
  }

  if (!nameRegex.test(firstName)) {
    return res.render("pages/auth/register.twig", {
      error:
        "Le nom doit contenir entre 2 et 40 caractères et ne contenir que des caractères valides",
      formData: req.body,
    });
  }

  try {
    const company = await prisma.company.create({
      data: {
        companyName,
        lastName,
        firstName,
        siret,
        password,
      },
    });
    req.session.companyId = company.id;
    req.session.companySiret = company.siret;

    res.redirect("/login?success=La société est créée :");
  } catch (error) {
    console.error(error);

    if (error.code === "P2002") {
      return res.render("pages/auth/register.twig", {
        error: "Une entreprise avec ce SIRET existe déjà",
        formData: req.body,
      });
    }

    return res.render("pages/auth/register.twig", {
      error: "Erreur serveur",
      formData: req.body,
    });
  }
}

export async function postLogin(req, res) {
  try {
    const company = await prisma.company.findUnique({
      where: {
        siret: req.body.siret,
      },
    });

    if (!company) {
      return res.render("pages/auth/loginCompany.twig", {
        error: "SIRET ou mot de passe incorect",
      });
    }
    const match = await bcrypt.compare(req.body.password, company.password);

    if (!match) {
      return res.render("pages/auth/loginCompany.twig", {
        error: "SIRET ou mot de passe incorect",
      });
    }

    req.session.companyId = company.id;
    req.session.companySiret = company.siret;

    return res.redirect("/dashboard");
  } catch (error) {
    console.error(error);
    res.render("pages/auth/loginCompany.twig", {
      error: "Erreur serveur",
    });
  }
}
