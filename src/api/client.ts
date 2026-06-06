import axios, {
  type AxiosError,
  type CreateAxiosDefaults,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse
} from "axios";
import { getAuthToken } from "./auth";

export interface ApiClientOptions {
  baseURL: string;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

export interface ApiErrorPayload {
  status?: number;
  method?: string;
  url?: string;
  data?: unknown;
  message: string;
}

export class ApiRequestError extends Error {
  readonly payload: ApiErrorPayload;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiRequestError";
    this.payload = payload;
  }
}

export function createApiClient(options: ApiClientOptions): AxiosInstance {
  const axiosOptions: CreateAxiosDefaults = {
    baseURL: options.baseURL,
    timeout: options.timeoutMs ?? 30_000
  };

  if (options.headers) {
    axiosOptions.headers = options.headers;
  }

  const client = axios.create(axiosOptions);

  client.interceptors.request.use(async (config) => {
    const token = await getAuthToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  client.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError) => {
      const status = error.response?.status;
      const method = error.config?.method?.toUpperCase();
      const url = error.config?.url;
      const payload: ApiErrorPayload = {
        data: error.response?.data,
        message: `${method ?? "HTTP"} ${url ?? ""} failed${status ? ` with ${status}` : ""}`
      };

      if (status !== undefined) {
        payload.status = status;
      }

      if (method !== undefined) {
        payload.method = method;
      }

      if (url !== undefined) {
        payload.url = url;
      }

      throw new ApiRequestError(payload);
    }
  );

  return client;
}

export async function request<T>(client: AxiosInstance, config: AxiosRequestConfig): Promise<T> {
  const response = await client.request<T>(config);
  return response.data;
}
