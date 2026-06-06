import { defineChain } from "viem";
import { env } from "@/config/env";

export const localAnvilChain = defineChain({
  id: env.CHAIN_ID,
  name: "Local EVM",
  nativeCurrency: {
    decimals: 18,
    name: "Ether",
    symbol: "ETH"
  },
  rpcUrls: {
    default: {
      http: [env.CHAIN_RPC_URL]
    }
  }
});

export const defaultApiHeaders = {
  "content-type": "application/json"
} as const;
