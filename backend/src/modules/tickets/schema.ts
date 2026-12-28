import { z } from "zod";
const positiveInteger = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number);
export const ticketQuerySchema = z.strictObject({
  page: positiveInteger.pipe(z.int().max(100000)).default(1),
  limit: positiveInteger.pipe(z.int().max(100)).default(20),
  status: z
    .enum(["open", "pending", "in_progress", "resolved", "closed"])
    .optional(),
  channel: z.enum(["email", "chat"]).optional(),
  q: z.string().trim().min(1).max(100).optional(),
});
export type TicketQuery = z.infer<typeof ticketQuerySchema>;
export const ticketIdSchema = z.string().regex(/^tkt_[a-zA-Z0-9_-]{1,64}$/);
