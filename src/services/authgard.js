import { PrismaClient } from "../../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";
const prisma = new PrismaClient({ adapter });

export async function authguard(req, res, next) {
  /// supression de la cession le temps du dev à supprimer pour la démo
  // 🔧 MODE DEV
  /*if (process.env.NODE_ENV === "development") {
    req.session.companyId = 1;
    return next();
  }

  //// penser à l'enlever !!!!!
*/

  if (req.session.companyId) {
    try {
      const company = await prisma.company.findUnique({
        select: {
          id: true,
          companyName: true,
          firstName: true,
          lastName: true,
          siret: true,
        },
        where: {
          id: req.session.companyId,
        },
      });

      if (company) {
        req.company = company;
        res.locals.company = company;
        return next();
      } else {
        return res.redirect("/login");
      }
    } catch (error) {
      console.error(error);
      return res.redirect("/login");
    }
  } else {
    return res.redirect("/login");
  }
}
