import { env } from "@/config/env";
import { accountFromPrivateKey } from "@/chain/client";

export function getDefaultTestAccount() {
  if (!env.TEST_PRIVATE_KEY) {
    throw new Error("TEST_PRIVATE_KEY is required to create the default test account");
  }

  return accountFromPrivateKey(env.TEST_PRIVATE_KEY as `0x${string}`);
}
