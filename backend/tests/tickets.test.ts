import { expect, it } from "vitest";
import { ticketQuerySchema } from "../src/modules/tickets/schema.js";
it("bounds pagination and rejects duplicate parameters", () => {
  expect(ticketQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
  for (const query of [
    { page: "0" },
    { limit: "101" },
    { page: ["2", "3"] },
    { page: "1.2" },
  ])
    expect(ticketQuerySchema.safeParse(query).success).toBe(false);
});
it("rejects invalid filters and trims search terms", () => {
  expect(ticketQuerySchema.parse({ q: " earbuds " }).q).toBe("earbuds");
  for (const query of [{ channel: "other" }, { status: "bad" }, { q: " " }])
    expect(ticketQuerySchema.safeParse(query).success).toBe(false);
});
