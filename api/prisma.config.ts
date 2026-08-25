import dotenv from "dotenv";
import { resolve } from "node:path";
import type { PrismaConfig } from "prisma";

dotenv.config({ path: resolve(process.cwd(), "prisma/.env") });
dotenv.config({ path: resolve(process.cwd(), "../prisma/.env") });

export default {
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL,
  },
} satisfies PrismaConfig;

