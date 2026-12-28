import { it, expect } from "vitest";
import { orderItem } from "../src/modules/orders/item.js";
it.each([
  { sku: " " },
  { name: "" },
  { category: "" },
  { quantity: 0 },
  { quantity: 1.2 },
  { final_sale: "false" },
])("rejects malformed items %o", (bad) => {
  expect(
    orderItem.safeParse({
      sku: "X",
      name: "A",
      category: "audio",
      quantity: 1,
      final_sale: false,
      ...bad,
    }).success,
  ).toBe(false);
});
