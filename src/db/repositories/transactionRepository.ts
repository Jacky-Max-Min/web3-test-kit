import { eq } from "drizzle-orm";
import { randomId } from "@/utils/uuid";
import { stringifyBigInt } from "@/utils/bigint";
import { testTransactions, type NewTestTransaction, type TestTransaction } from "../schema";
import type { TestKitDatabase } from "../client";

export class TransactionRepository {
  constructor(private readonly db: TestKitDatabase) {}

  async record(
    input: Omit<NewTestTransaction, "id" | "value" | "status"> & {
      value?: bigint | string;
      status?: NewTestTransaction["status"];
    }
  ): Promise<TestTransaction> {
    const [transaction] = await this.db
      .insert(testTransactions)
      .values({
        id: randomId("tx"),
        runId: input.runId,
        txHash: input.txHash,
        chainId: input.chainId,
        status: input.status ?? "pending",
        value: input.value === undefined ? "0" : stringifyBigInt(input.value),
        metadata: input.metadata
      })
      .returning();

    if (!transaction) {
      throw new Error("Failed to record transaction");
    }

    return transaction;
  }

  async updateStatus(txHash: string, status: NewTestTransaction["status"]): Promise<void> {
    await this.db.update(testTransactions).set({ status }).where(eq(testTransactions.txHash, txHash));
  }
}
