export type AuthTokenProvider = () => string | Promise<string | undefined> | undefined;

let tokenProvider: AuthTokenProvider | undefined;

export function setAuthTokenProvider(provider: AuthTokenProvider | undefined): void {
  tokenProvider = provider;
}

export async function getAuthToken(): Promise<string | undefined> {
  return tokenProvider?.();
}

export function clearAuthTokenProvider(): void {
  tokenProvider = undefined;
}
