import { and, eq } from "drizzle-orm";
import { randomId } from "@/utils/uuid";
import {
  reconciliationRecords,
  type NewReconciliationRecord,
  type ReconciliationRecord
} from "../schema";
import type { TestKitDatabase } from "../client";

export class ReconciliationRepository {
  constructor(private readonly db: TestKitDatabase) {}

  async record(input: Omit<NewReconciliationRecord, "id">): Promise<ReconciliationRecord> {
    const [record] = await this.db
      .insert(reconciliationRecords)
      .values({
        id: randomId("recon"),
        ...input
      })
      .returning();

    if (!record) {
      throw new Error("Failed to record reconciliation result");
    }

    return record;
  }

  async findByClientOrderId(runId: string, clientOrderId: string): Promise<ReconciliationRecord[]> {
    return this.db
      .select()
      .from(reconciliationRecords)
      .where(and(eq(reconciliationRecords.runId, runId), eq(reconciliationRecords.clientOrderId, clientOrderId)));
  }

  async findByTxHash(runId: string, txHash: string): Promise<ReconciliationRecord[]> {
    return this.db
      .select()
      .from(reconciliationRecords)
      .where(and(eq(reconciliationRecords.runId, runId), eq(reconciliationRecords.txHash, txHash)));
  }
}
