import "dotenv/config";

function readString(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;

  if (value === undefined || value.length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function readOptionalString(name: string): string | undefined {
  const value = process.env[name];
  return value && value.length > 0 ? value : undefined;
}

function readNumber(name: string, fallback: number): number {
  const raw = process.env[name];

  if (!raw) {
    return fallback;
  }

  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw new Error(`Environment variable ${name} must be a number`);
  }

  return value;
}

export const env = {
  API_BASE_URL: readString("API_BASE_URL", "http://localhost:3000"),
  API_TIMEOUT_MS: readNumber("API_TIMEOUT_MS", 30_000),
  TEST_DB_PATH: readString("TEST_DB_PATH", "./data/test-kit.sqlite"),
  CHAIN_RPC_URL: readString("CHAIN_RPC_URL", "http://localhost:8545"),
  CHAIN_ID: readNumber("CHAIN_ID", 31_337),
  TEST_PRIVATE_KEY: readOptionalString("TEST_PRIVATE_KEY")
} as const;
