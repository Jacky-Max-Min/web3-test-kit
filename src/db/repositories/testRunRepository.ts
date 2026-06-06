import { eq } from "drizzle-orm";
import { randomId } from "@/utils/uuid";
import { nowIso } from "@/utils/time";
import { testRuns, type NewTestRun, type TestRun } from "../schema";
import type { TestKitDatabase } from "../client";

export class TestRunRepository {
  constructor(private readonly db: TestKitDatabase) {}

  async create(input: Omit<NewTestRun, "id" | "status" | "startedAt"> & Partial<Pick<NewTestRun, "id">>): Promise<TestRun> {
    const [run] = await this.db
      .insert(testRuns)
      .values({
        id: input.id ?? randomId("run"),
        name: input.name,
        status: "running",
        metadata: input.metadata
      })
      .returning();

    if (!run) {
      throw new Error("Failed to create test run");
    }

    return run;
  }

  async markPassed(id: string): Promise<void> {
    await this.finish(id, "passed");
  }

  async markFailed(id: string): Promise<void> {
    await this.finish(id, "failed");
  }

  private async finish(id: string, status: "passed" | "failed"): Promise<void> {
    await this.db.update(testRuns).set({ status, finishedAt: nowIso() }).where(eq(testRuns.id, id));
  }
}
