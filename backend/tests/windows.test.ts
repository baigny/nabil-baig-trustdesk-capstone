import { expect, it } from "vitest";
import { getPolicyWindows } from "../src/modules/policy/windows.js";
import { loadFixtures } from "../src/seed/fixtures.js";
it("uses the date of each ticket for the same order", () => {
  const { orders, tickets } = loadFixtures();
  const order = orders.find((o) => o.order_id === "ord_5001")!;
  expect(
    tickets
      .filter((t) => t.order_id === order.order_id)
      .map((t) => getPolicyWindows(t, order)?.returnOpen),
  ).toEqual([true, false]);
});
it("includes the final local day and clamps leap-day warranties", () => {
  const order = {
    delivered_at: new Date("2024-02-29"),
    eligible_return_until: new Date("2024-03-07"),
  };
  const check = (day: string) =>
    getPolicyWindows({ created_at: new Date(day) }, order)!;
  expect(check("2024-03-07T23:59:59+05:30").returnOpen).toBe(true);
  expect(check("2024-03-08T00:00:00+05:30").returnOpen).toBe(false);
  expect(check("2025-02-28").standardWarrantyOpen).toBe(true);
  expect(check("2025-03-01").standardWarrantyOpen).toBe(false);
  expect(check("2025-03-01").extendedWarrantyOpen).toBe(true);
});

it("uses the earlier of the order deadline and the seven-day policy cap", () => {
  const check = (date: string, deadline: string) =>
    getPolicyWindows(
      { created_at: new Date(date) },
      {
        delivered_at: new Date("2026-01-01"),
        eligible_return_until: new Date(deadline),
      },
    );
  expect(check("2026-01-09", "2026-01-15")?.returnOpen).toBe(false);
  expect(check("2026-01-06", "2026-01-05")?.returnOpen).toBe(false);
  expect(check("2025-12-31", "2026-01-05")).toBeNull();
});
