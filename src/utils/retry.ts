import { wait } from "./wait";

export interface RetryOptions {
  attempts?: number;
  delayMs?: number;
  backoffFactor?: number;
  shouldRetry?: (error: unknown, attempt: number) => boolean | Promise<boolean>;
}

export async function retry<T>(operation: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const attempts = options.attempts ?? 3;
  const delayMs = options.delayMs ?? 500;
  const backoffFactor = options.backoffFactor ?? 1;
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      const canRetry = attempt < attempts && (await (options.shouldRetry?.(error, attempt) ?? true));

      if (!canRetry) {
        break;
      }

      await wait(delayMs * backoffFactor ** (attempt - 1));
    }
  }

  throw lastError;
}
