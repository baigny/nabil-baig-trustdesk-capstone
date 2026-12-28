import "dotenv/config";
import { disconnectDatabase } from "./config/database.js";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { pino } from "pino";
const logger = pino({ level: env.LOG_LEVEL });
const server = app.listen(env.PORT, () =>
  logger.info({ port: env.PORT }, "TrustDesk listening"),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close(() => void disconnectDatabase()));
