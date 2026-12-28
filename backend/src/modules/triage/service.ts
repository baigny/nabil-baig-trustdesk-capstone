import { z } from "zod";
import { triageSchema } from "./schema.js";

export type TriageProvider = (message: string) => Promise<unknown>;

const ticketMessage = z.string().trim().min(1).max(10000);

export async function classifyTicket(
  message: string,
  provider: TriageProvider,
) {
  const input = ticketMessage.parse(message);
  const result = triageSchema.parse(await provider(input));
  if (!result.intent.trim() || !result.reason.trim()) {
    throw new Error("Incomplete ticket classification");
  }
  return result;
}
