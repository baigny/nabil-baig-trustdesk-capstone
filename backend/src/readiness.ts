import { Redis } from "ioredis";
import { createDatabase } from "./config/database.js";
import { env, redisUrl } from "./config/env.js";

async function probe() {
  const url = redisUrl();
  const db = createDatabase();
  const redis = new Redis(url, {
    lazyConnect: true,
    retryStrategy: () => null,
    connectTimeout: env.REDIS_CONNECT_TIMEOUT_MS,
    commandTimeout: env.REDIS_COMMAND_TIMEOUT_MS,
  });
  redis.on("error", () => {
    /* A failed PING is reported by the caller. */
  });
  try {
    await Promise.all([
      db.$queryRaw`SELECT 1`,
      redis.ping().then((reply) => {
        if (reply !== "PONG") throw new Error("Redis ping failed");
      }),
    ]);
  } finally {
    redis.disconnect();
    await db.$disconnect();
  }
}
// Concurrent probes share one pair of connections.
let pending: Promise<void> | undefined;
export function checkServices() {
  return (pending ??= probe().finally(() => {
    pending = undefined;
  }));
}
