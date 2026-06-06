import { randomId } from "@/utils/uuid";
import { Prisma, TestRunStatus, type TestRun } from "../generated/prisma/client";
import type { TestKitDatabase } from "../client";

export interface CreateTestRunInput {
  id?: string;
  name: string;
  metadata?: Prisma.InputJsonValue;
}

export class TestRunRepository {
  constructor(private readonly db: TestKitDatabase) {}

  async create(input: CreateTestRunInput): Promise<TestRun> {
    return this.db.testRun.create({
      data: {
        id: input.id ?? randomId("run"),
        name: input.name,
        status: TestRunStatus.running,
        ...(input.metadata === undefined ? {} : { metadata: input.metadata })
      }
    });
  }

  async track<T>(input: CreateTestRunInput, test: (run: TestRun) => Promise<T>): Promise<T> {
    const run = await this.create(input);

    try {
      const result = await test(run);
      await this.markPassed(run.id);
      return result;
    } catch (error) {
      await this.markFailed(run.id);
      throw error;
    }
  }

  async markPassed(id: string): Promise<void> {
    await this.finish(id, TestRunStatus.passed);
  }

  async markFailed(id: string): Promise<void> {
    await this.finish(id, TestRunStatus.failed);
  }

  private async finish(
    id: string,
    status: typeof TestRunStatus.passed | typeof TestRunStatus.failed
  ): Promise<void> {
    await this.db.testRun.update({
      where: { id },
      data: { status, finishedAt: new Date() }
    });
  }
}
