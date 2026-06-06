import {
  createPublicClient,
  createWalletClient,
  http,
  type Account,
  type Chain,
  type PublicClient,
  type Transport,
  type WalletClient
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

export interface ChainClientOptions {
  rpcUrl: string;
  chain: Chain;
}

export function createViemPublicClient(options: ChainClientOptions): PublicClient<Transport, Chain> {
  return createPublicClient({
    chain: options.chain,
    transport: http(options.rpcUrl)
  });
}

export function createViemWalletClient(
  options: ChainClientOptions & { account: Account }
): WalletClient<Transport, Chain, Account> {
  return createWalletClient({
    account: options.account,
    chain: options.chain,
    transport: http(options.rpcUrl),
  });
}

export function accountFromPrivateKey(privateKey: `0x${string}`): Account {
  return privateKeyToAccount(privateKey);
}
