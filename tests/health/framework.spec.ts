import { describe, expect, it } from "vitest";
import { jsonWithBigInt, parseBigInt, retry, stringifyBigInt, waitUntil } from "@/utils";

describe("framework utilities", () => {
  it("serializes chain bigint values safely", () => {
    expect(stringifyBigInt(10n)).toBe("10");
    expect(parseBigInt("10")).toBe(10n);
    expect(jsonWithBigInt({ value: 10n })).toBe('{"value":"10"}');
  });

  it("retries transient async operations", async () => {
    let attempts = 0;

    const result = await retry(
      async () => {
        attempts += 1;

        if (attempts < 2) {
          throw new Error("not yet");
        }

        return "ok";
      },
      { attempts: 2, delayMs: 1 }
    );

    expect(result).toBe("ok");
    expect(attempts).toBe(2);
  });

  it("waits until a condition is true", async () => {
    let ready = false;
    setTimeout(() => {
      ready = true;
    }, 1);

    await expect(waitUntil(() => ready, { timeoutMs: 100, intervalMs: 1 })).resolves.toBeUndefined();
  });
});
