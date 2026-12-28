import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";
export default defineConfig(({ mode }) => {
  const { DEV_PORT } = loadEnv(mode, process.cwd(), "DEV_");
  const port = Number(DEV_PORT ?? 5173);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid DEV_PORT");
  return { plugins: [react(), tailwind()], server: { port, strictPort: true } };
});
