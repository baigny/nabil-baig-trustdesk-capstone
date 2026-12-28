import { z } from "zod";
const text = z.string().trim().min(1);
export const orderItem = z.object({
  sku: text,
  name: text,
  quantity: z.int().positive(),
  category: text,
  final_sale: z.boolean(),
});
export type OrderItem = z.infer<typeof orderItem>;
