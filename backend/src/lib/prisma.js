// Prisma client singleton.
// ----------------------------------------------------------------------
// Hot-reload environments can instantiate modules repeatedly, so cache the
// client during development to avoid exhausting the database connection limit.
// Only `error` is logged in production — query logs can contain personal data.

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__penuelPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "production" ? ["error"] : ["warn", "error"],
    errorFormat: "minimal",
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__penuelPrisma = prisma;
}

export default prisma;
