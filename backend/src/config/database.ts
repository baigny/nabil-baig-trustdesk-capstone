import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { env, databaseUrl } from "./env.js";
export function createDatabase() {
  const connectionString = databaseUrl();
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      connectionTimeoutMillis: env.DB_TIMEOUT_MS,
      query_timeout: env.DB_TIMEOUT_MS,
    }),
  });
}
let sharedDatabase: PrismaClient | undefined;
export function getDatabase() {
  return (sharedDatabase ??= createDatabase());
}
export async function disconnectDatabase() {
  await sharedDatabase?.$disconnect();
}
