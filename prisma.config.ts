import "dotenv/config";
import { defineConfig } from "prisma/config";

const databasePath = process.env.TEST_DB_PATH ?? "./data/test-kit.sqlite";
const databaseUrl = databasePath.startsWith("file:") ? databasePath : `file:${databasePath}`;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations"
  },
  datasource: {
    url: databaseUrl
  }
});
