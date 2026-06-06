import { clearAuthTokenProvider } from "@/api/auth";

afterEach(() => {
  clearAuthTokenProvider();
});
