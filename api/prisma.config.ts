import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
<<<<<<< HEAD
<<<<<<< HEAD
    url: env("DATABASE_URL"),
=======
    url: process.env("DATABASE_URL"),
>>>>>>> a661bd5 (changed prisma.config.ts syntax for database_url to process.env)
=======
    url: process.env.DATABASE_URL,
>>>>>>> 38e593a (install types and changed prisma config file again.)
  },
});
