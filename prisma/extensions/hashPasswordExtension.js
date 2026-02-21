import { Prisma } from "../../generated/prisma/client.js";
import bcrypt from "bcrypt";

export const hashPasswordExtension = Prisma.defineExtension({
  name: "hashPassword",
  query: {
    candidate: {
      create: async ({ args, query }) => {
        if (args.data.password) {
          args.data.password = await bcrypt.hash(args.data.password, 10);
        }
        return query(args);
      },

      updateMany: async ({ args, query }) => {
        if (args.data.password) {
          args.data.password = await bcrypt.hash(args.data.password, 10);
        }
        return query(args);
      },
    },

    company: {
      create: async ({ args, query }) => {
        if (args.data.password) {
          args.data.password = await bcrypt.hash(args.data.password, 10);
        }
        return query(args);
      },
    },
  },
});
