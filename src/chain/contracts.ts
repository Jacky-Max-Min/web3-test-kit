import type {
  Account,
  Chain,
  Hash,
  PublicClient,
  ReadContractParameters,
  SimulateContractParameters,
  Transport,
  WalletClient,
  WriteContractParameters
} from "viem";

export async function readContract(
  client: PublicClient<Transport, Chain>,
  params: ReadContractParameters
) {
  return client.readContract(params);
}

export async function simulateContract(
  client: PublicClient<Transport, Chain>,
  params: SimulateContractParameters
) {
  return client.simulateContract(params);
}

export async function writeContract(
  client: WalletClient<Transport, Chain, Account>,
  params: WriteContractParameters
): Promise<Hash> {
  return client.writeContract(params);
}

export async function waitForReceipt(client: PublicClient<Transport, Chain>, hash: Hash) {
  return client.waitForTransactionReceipt({ hash });
}
