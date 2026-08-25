try {
  require("dotenv/config");
} catch {
  // Ignore if dotenv is not loaded yet
}
import type { PrismaConfig } from "prisma";

export default {
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL || "postgresql://mock:mock@localhost:5432/mock",
  },
} satisfies PrismaConfig;

