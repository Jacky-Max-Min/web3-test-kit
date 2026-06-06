export function stringifyBigInt(value: bigint | string | number): string {
  if (typeof value === "bigint") {
    return value.toString();
  }

  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) {
      throw new Error("Unsafe number cannot be converted to bigint string");
    }

    return BigInt(value).toString();
  }

  return BigInt(value).toString();
}

export function parseBigInt(value: string): bigint {
  return BigInt(value);
}

export function jsonWithBigInt(value: unknown): string {
  return JSON.stringify(value, (_key, current) =>
    typeof current === "bigint" ? current.toString() : current
  );
}
