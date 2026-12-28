import { it, expect } from "vitest";
import { loadCases } from "../src/modules/evaluations/cases.js";
it("loads all eight linked cases outside the production seed", () => {
  const cases = loadCases();
  expect(cases).toHaveLength(8);
  const first = JSON.stringify(cases[0]);
  expect(() => loadCases(first + "\n" + first)).toThrow("line 2");
  expect(() =>
    loadCases(JSON.stringify({ ...cases[0], ticket_id: "missing" })),
  ).toThrow("line 1");
});
