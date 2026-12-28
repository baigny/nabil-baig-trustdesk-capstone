import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3199";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL },
  webServer: {
    command: "node dist/server.js",
    env: { PORT: "3199" },
    url: baseURL + "/health",
  },
});
