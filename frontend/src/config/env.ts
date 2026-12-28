/// <reference types="vite/client" />
const apiUrl = new URL(
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000",
);
if (
  !["http:", "https:"].includes(apiUrl.protocol) ||
  apiUrl.username ||
  apiUrl.password
)
  throw new Error("Invalid public API URL");
export const frontendConfig = {
  apiBaseUrl: apiUrl.href.replace(/\/$/, ""),
  appName: import.meta.env.VITE_APP_NAME ?? "TrustDesk",
} as const;
