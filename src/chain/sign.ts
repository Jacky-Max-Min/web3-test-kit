import {
  Interface,
  type InterfaceAbi,
  TypedDataEncoder,
  type TypedDataDomain,
  type TypedDataField
} from "ethers";

export function encodeFunctionData(
  abi: InterfaceAbi,
  functionName: string,
  args: readonly unknown[] = []
): string {
  const contractInterface = new Interface(abi);
  return contractInterface.encodeFunctionData(functionName, args);
}

export function decodeFunctionResult<T = unknown>(
  abi: InterfaceAbi,
  functionName: string,
  data: string
): T {
  const contractInterface = new Interface(abi);
  return contractInterface.decodeFunctionResult(functionName, data).toObject() as T;
}

export function hashTypedData(
  domain: TypedDataDomain,
  types: Record<string, TypedDataField[]>,
  value: Record<string, unknown>
): string {
  return TypedDataEncoder.hash(domain, types, value);
}
