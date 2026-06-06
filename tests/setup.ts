import { clearAuthTokenProvider } from "@/api/auth";

afterEach(() => {
  console.log('Test teardown complete');
  clearAuthTokenProvider();
});
