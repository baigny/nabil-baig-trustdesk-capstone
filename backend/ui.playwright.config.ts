import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./browser-specs",
  use: { baseURL: "http://127.0.0.1:4199" },
  webServer: {
    command: "npm --prefix ../frontend run dev -- --host 127.0.0.1 --port 4199",
    url: "http://127.0.0.1:4199",
  },
});
