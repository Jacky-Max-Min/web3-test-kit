import type { AxiosRequestConfig } from "axios";
import { createApiClient, request } from "./client";
import { env } from "@/config/env";

const defaultClient = createApiClient({
  baseURL: env.API_BASE_URL,
  timeoutMs: env.API_TIMEOUT_MS
});

export async function orvalRequest<T>(config: AxiosRequestConfig): Promise<T> {
  return request<T>(defaultClient, config);
}
