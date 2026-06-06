import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { nowIso } from "@/utils/time";

export const testRuns = sqliteTable("test_runs", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status", { enum: ["running", "passed", "failed"] }).notNull(),
  startedAt: text("started_at").notNull().$defaultFn(nowIso),
  finishedAt: text("finished_at"),
  metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>()
});

export const testTransactions = sqliteTable("test_transactions", {
  id: text("id").primaryKey(),
  runId: text("run_id").notNull().references(() => testRuns.id),
  txHash: text("tx_hash").notNull(),
  chainId: integer("chain_id").notNull(),
  status: text("status", { enum: ["pending", "success", "failed"] }).notNull(),
  value: text("value").notNull().default("0"),
  metadata: text("metadata", { mode: "json" }).$type<Record<string, unknown>>(),
  createdAt: text("created_at").notNull().$defaultFn(nowIso)
});

export const reconciliationRecords = sqliteTable("reconciliation_records", {
  id: text("id").primaryKey(),
  runId: text("run_id").notNull().references(() => testRuns.id),
  clientOrderId: text("client_order_id"),
  txHash: text("tx_hash"),
  source: text("source").notNull(),
  target: text("target").notNull(),
  status: text("status", { enum: ["matched", "mismatched", "missing"] }).notNull(),
  details: text("details", { mode: "json" }).$type<Record<string, unknown>>(),
  createdAt: text("created_at").notNull().$defaultFn(nowIso)
});

export type TestRun = typeof testRuns.$inferSelect;
export type NewTestRun = typeof testRuns.$inferInsert;
export type TestTransaction = typeof testTransactions.$inferSelect;
export type NewTestTransaction = typeof testTransactions.$inferInsert;
export type ReconciliationRecord = typeof reconciliationRecords.$inferSelect;
export type NewReconciliationRecord = typeof reconciliationRecords.$inferInsert;
