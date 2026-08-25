<<<<<<< HEAD
import dotenv from "dotenv";
=======
try {
  require("dotenv/config");
} catch {
  // Ignore if dotenv is not loaded yet
}
>>>>>>> refs/remotes/origin/main
import type { PrismaConfig } from "prisma";

dotenv.config({ path: "prisma/.env" });

export default {
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL || "postgresql://mock:mock@localhost:5432/mock",
  },
} satisfies PrismaConfig;

