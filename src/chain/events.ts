import { Interface, type InterfaceAbi, type LogDescription } from "ethers";
import type { Log } from "viem";

export interface ParsedEvent<TArgs = unknown> {
  name: string;
  signature: string;
  args: TArgs;
  log: Log;
}

export function parseEventLog<TArgs = unknown>(
  abi: InterfaceAbi,
  log: Pick<Log, "topics" | "data"> & Partial<Log>
): ParsedEvent<TArgs> | undefined {
  const contractInterface = new Interface(abi);
  const parsed = contractInterface.parseLog({
    topics: [...log.topics],
    data: log.data
  });

  if (!parsed) {
    return undefined;
  }

  return toParsedEvent<TArgs>(parsed, log as Log);
}

export function findEventLog<TArgs = unknown>(
  abi: InterfaceAbi,
  logs: Log[],
  eventName: string
): ParsedEvent<TArgs> | undefined {
  for (const log of logs) {
    const parsed = parseEventLog<TArgs>(abi, log);

    if (parsed?.name === eventName) {
      return parsed;
    }
  }

  return undefined;
}

function toParsedEvent<TArgs>(parsed: LogDescription, log: Log): ParsedEvent<TArgs> {
  return {
    name: parsed.name,
    signature: parsed.signature,
    args: parsed.args.toObject() as TArgs,
    log
  };
}
