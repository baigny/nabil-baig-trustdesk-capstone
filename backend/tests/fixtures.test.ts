import { it, expect } from "vitest";
import { loadFixtures } from "../src/seed/fixtures.js";
const data = loadFixtures();
it("loads the canonical fixtures with unique identifiers", () => {
  const ids = [
    data.customers.map((x) => x.customer_id),
    data.orders.map((x) => x.order_id),
    data.tickets.map((x) => x.ticket_id),
    data.documents.map((x) => x.doc_id),
    data.tools.map((x) => x.tool_name),
  ];
  expect(ids.map((list) => list.length)).toEqual([6, 6, 8, 8, 6]);
  for (const list of ids) expect(new Set(list).size).toBe(list.length);
  expect(ids[3]).toContain("KB-ADVERSARIAL-001");
});
it("preserves order ownership and excludes evaluation answers", () => {
  for (const t of data.tickets) {
    expect(Object.keys(t).some((k) => k.startsWith("expected_"))).toBe(false);
    if (t.order_id)
      expect(
        data.orders.find((o) => o.order_id === t.order_id)?.customer_id,
      ).toBe(t.customer_id);
  }
});
