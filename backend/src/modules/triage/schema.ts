import { z } from "zod";

export const categorySchema = z.enum([
  "shipping",
  "refund",
  "warranty",
  "billing",
  "account_security",
  "general",
]);
export const prioritySchema = z.enum(["low", "medium", "high", "urgent"]);

export const triageSchema = z.strictObject({
  category: categorySchema,
  priority: prioritySchema,
  sentiment: z.enum(["negative", "neutral", "positive", "frustrated"]),
  intent: z.string().min(1).max(200),
  shouldEscalate: z.boolean(),
  reason: z.string().min(1).max(500),
});
