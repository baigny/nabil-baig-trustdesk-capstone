import { z } from "zod";
const database = z.url({ protocol: /^postgres(ql)?$/, hostname: /.+/ });
const redis = z.url({ protocol: /^rediss?$/, hostname: /.+/ });
const timeoutMs = z.coerce.number().int().positive().max(120000);
export const environment = z.object({
  FRONTEND_ORIGIN: z
    .url({ protocol: /^https?$/ })
    .transform((value) => new URL(value).origin)
    .default("http://localhost:5173"),
  INVITE_MANAGER_EMAIL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().toLowerCase().pipe(z.email()).optional(),
  ),
  INVITE_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
  JWT_SECRET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().min(32).optional(),
  ),
  JWT_TTL_SECONDS: z.coerce.number().int().min(60).max(86400).default(1800),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z
    .enum(["silent", "error", "warn", "info", "debug"])
    .default("info"),
  DB_TIMEOUT_MS: timeoutMs.default(5000),
  REDIS_CONNECT_TIMEOUT_MS: timeoutMs.default(3000),
  REDIS_COMMAND_TIMEOUT_MS: timeoutMs.default(4000),
  JSON_LIMIT_KB: z.coerce.number().int().min(1).max(10240).default(100),
  DATABASE_URL: database.optional(),
  REDIS_URL: redis.optional(),
});
export const env = environment.parse(process.env);
export function databaseUrl() {
  return database.parse(env.DATABASE_URL);
}
export function redisUrl() {
  return redis.parse(env.REDIS_URL);
}
