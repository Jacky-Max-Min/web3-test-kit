import { randomUUID } from "node:crypto";

export function uuid(): string {
  return randomUUID();
}

export function randomId(prefix: string): string {
  return `${prefix}_${randomUUID()}`;
}
