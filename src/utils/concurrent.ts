import { performance } from "node:perf_hooks";

export interface ConcurrentTaskContext {
  iteration: number;
  workerId: number;
  signal?: AbortSignal;
}

interface ConcurrentOptionsBase {
  concurrency: number;
  maxRecordedErrors?: number;
  signal?: AbortSignal;
}

export type ConcurrentRunOptions = ConcurrentOptionsBase &
  (
    | { totalRuns: number; durationMs?: never }
    | { durationMs: number; totalRuns?: never }
  );

export interface ConcurrentTaskError {
  iteration: number;
  workerId: number;
  error: unknown;
}

export interface ConcurrentRunResult {
  startedAt: Date;
  finishedAt: Date;
  durationMs: number;
  total: number;
  succeeded: number;
  failed: number;
  successRate: number;
  requestsPerSecond: number;
  latencyMs: {
    min: number;
    max: number;
    average: number;
    p50: number;
    p95: number;
    p99: number;
  };
  errors: ConcurrentTaskError[];
}

export interface ConcurrentAssertions {
  minTotal?: number;
  maxFailures?: number;
  minSuccessRate?: number;
  minRequestsPerSecond?: number;
  maxP95DurationMs?: number;
}

export async function runConcurrent(
  task: (context: ConcurrentTaskContext) => Promise<unknown>,
  options: ConcurrentRunOptions
): Promise<ConcurrentRunResult> {
  validateOptions(options);

  const startedAt = new Date();
  const startedTime = performance.now();
  const deadline = "durationMs" in options ? startedTime + options.durationMs : undefined;
  const latencies: number[] = [];
  const errors: ConcurrentTaskError[] = [];
  const maxRecordedErrors = options.maxRecordedErrors ?? 100;
  let nextIteration = 0;
  let succeeded = 0;
  let failed = 0;

  const claimIteration = (): number | undefined => {
    if (options.signal?.aborted) {
      return undefined;
    }

    if ("totalRuns" in options) {
      if (nextIteration >= options.totalRuns) {
        return undefined;
      }
    } else if (deadline !== undefined && performance.now() >= deadline) {
      return undefined;
    }

    const iteration = nextIteration;
    nextIteration += 1;
    return iteration;
  };

  const worker = async (workerId: number): Promise<void> => {
    while (true) {
      const iteration = claimIteration();

      if (iteration === undefined) {
        return;
      }

      const taskStartedTime = performance.now();

      try {
        await task({
          iteration,
          workerId,
          ...(options.signal === undefined ? {} : { signal: options.signal })
        });
        succeeded += 1;
      } catch (error) {
        failed += 1;
        if (errors.length < maxRecordedErrors) {
          errors.push({ iteration, workerId, error });
        }
      } finally {
        latencies.push(performance.now() - taskStartedTime);
      }
    }
  };

  await Promise.all(Array.from({ length: options.concurrency }, (_, workerId) => worker(workerId)));

  const finishedAt = new Date();
  const durationMs = performance.now() - startedTime;
  const total = latencies.length;

  return {
    startedAt,
    finishedAt,
    durationMs,
    total,
    succeeded,
    failed,
    successRate: total === 0 ? 0 : succeeded / total,
    requestsPerSecond: durationMs === 0 ? total : total / (durationMs / 1_000),
    latencyMs: calculateLatency(latencies),
    errors
  };
}

export function assertConcurrentResult(
  result: ConcurrentRunResult,
  assertions: ConcurrentAssertions = {}
): void {
  const failures: string[] = [];
  const minTotal = assertions.minTotal ?? 1;
  const maxFailures = assertions.maxFailures ?? 0;

  if (result.total < minTotal) {
    failures.push(`total runs ${result.total} was below ${minTotal}`);
  }

  if (result.failed > maxFailures) {
    failures.push(`failures ${result.failed} exceeded ${maxFailures}`);
  }

  if (assertions.minSuccessRate !== undefined && result.successRate < assertions.minSuccessRate) {
    failures.push(`success rate ${formatPercent(result.successRate)} was below ${formatPercent(assertions.minSuccessRate)}`);
  }

  if (
    assertions.minRequestsPerSecond !== undefined &&
    result.requestsPerSecond < assertions.minRequestsPerSecond
  ) {
    failures.push(
      `throughput ${result.requestsPerSecond.toFixed(2)} req/s was below ${assertions.minRequestsPerSecond.toFixed(2)} req/s`
    );
  }

  if (assertions.maxP95DurationMs !== undefined && result.latencyMs.p95 > assertions.maxP95DurationMs) {
    failures.push(`p95 latency ${result.latencyMs.p95.toFixed(2)}ms exceeded ${assertions.maxP95DurationMs.toFixed(2)}ms`);
  }

  if (failures.length > 0) {
    throw new Error(`Concurrent test failed: ${failures.join("; ")}`);
  }
}

export async function runConcurrentTest(
  task: (context: ConcurrentTaskContext) => Promise<unknown>,
  options: ConcurrentRunOptions,
  assertions?: ConcurrentAssertions
): Promise<ConcurrentRunResult> {
  const result = await runConcurrent(task, options);
  assertConcurrentResult(result, assertions);
  return result;
}

function validateOptions(options: ConcurrentRunOptions): void {
  if (!Number.isInteger(options.concurrency) || options.concurrency <= 0) {
    throw new Error("concurrency must be a positive integer");
  }

  if (
    options.maxRecordedErrors !== undefined &&
    (!Number.isInteger(options.maxRecordedErrors) || options.maxRecordedErrors < 0)
  ) {
    throw new Error("maxRecordedErrors must be a non-negative integer");
  }

  if ("totalRuns" in options && (!Number.isInteger(options.totalRuns) || options.totalRuns <= 0)) {
    throw new Error("totalRuns must be a positive integer");
  }

  if ("durationMs" in options && (!Number.isFinite(options.durationMs) || options.durationMs <= 0)) {
    throw new Error("durationMs must be greater than 0");
  }
}

function calculateLatency(values: number[]): ConcurrentRunResult["latencyMs"] {
  if (values.length === 0) {
    return { min: 0, max: 0, average: 0, p50: 0, p95: 0, p99: 0 };
  }

  const sorted = [...values].sort((left, right) => left - right);
  const total = sorted.reduce((sum, value) => sum + value, 0);

  return {
    min: sorted[0] ?? 0,
    max: sorted.at(-1) ?? 0,
    average: total / sorted.length,
    p50: percentile(sorted, 0.5),
    p95: percentile(sorted, 0.95),
    p99: percentile(sorted, 0.99)
  };
}

function percentile(sortedValues: number[], percentileValue: number): number {
  const index = Math.max(0, Math.ceil(sortedValues.length * percentileValue) - 1);
  return sortedValues[index] ?? 0;
}

function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}
