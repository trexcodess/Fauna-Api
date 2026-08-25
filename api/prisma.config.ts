import dotenv from "dotenv";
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

