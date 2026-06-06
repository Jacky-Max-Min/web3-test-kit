export function nowIso(): string {
  return new Date().toISOString();
}

export function unixSeconds(date = new Date()): number {
  return Math.floor(date.getTime() / 1000);
}
