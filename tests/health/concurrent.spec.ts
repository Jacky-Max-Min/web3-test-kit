import { describe, expect, it } from "vitest";
import { assertConcurrentResult, runConcurrent, runConcurrentTest } from "@/utils";

describe("concurrent test utilities", () => {
  it("limits concurrency for a fixed number of runs", async () => {
    let active = 0;
    let maxActive = 0;

    const result = await runConcurrent(
      async () => {
        active += 1;
        maxActive = Math.max(maxActive, active);
        await new Promise((resolve) => setTimeout(resolve, 2));
        active -= 1;
      },
      { totalRuns: 12, concurrency: 3 }
    );

    expect(result.total).toBe(12);
    expect(result.succeeded).toBe(12);
    expect(result.failed).toBe(0);
    expect(maxActive).toBe(3);
  });

  it("runs until the configured duration expires", async () => {
    const result = await runConcurrent(
      async () => {
        await new Promise((resolve) => setTimeout(resolve, 2));
      },
      { durationMs: 15, concurrency: 2 }
    );

    expect(result.total).toBeGreaterThan(0);
    expect(result.durationMs).toBeGreaterThanOrEqual(15);
  });

  it("fails a test when a result misses its thresholds", async () => {
    const result = await runConcurrent(async () => Promise.reject(new Error("request failed")), {
      totalRuns: 2,
      concurrency: 1
    });

    expect(() => assertConcurrentResult(result)).toThrow("failures 2 exceeded 0");
  });

  it("limits recorded error samples without changing the failure count", async () => {
    const result = await runConcurrent(async () => Promise.reject(new Error("request failed")), {
      totalRuns: 5,
      concurrency: 2,
      maxRecordedErrors: 2
    });

    expect(result.failed).toBe(5);
    expect(result.errors).toHaveLength(2);
  });

  it("returns metrics when all assertions pass", async () => {
    const result = await runConcurrentTest(async () => Promise.resolve(), { totalRuns: 3, concurrency: 2 });

    expect(result.successRate).toBe(1);
    expect(result.latencyMs.p95).toBeGreaterThanOrEqual(0);
  });
});
