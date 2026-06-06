import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { env } from "@/config/env";
import { PrismaClient } from "./generated/prisma/client";

export type TestKitDatabase = PrismaClient;

export function createDatabase(path = env.TEST_DB_PATH): TestKitDatabase {
  const databasePath = path.startsWith("file:") ? path.slice("file:".length) : path;
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(databasePath), { recursive: true });
  }

  const url = path.startsWith("file:") ? path : `file:${path}`;
  const adapter = new PrismaBetterSqlite3({ url });

  return new PrismaClient({ adapter });
}
