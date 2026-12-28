import { it, expect } from "vitest";
import {
  evaluateWarranty,
  evaluateReturn,
  type PolicyContext,
} from "../src/modules/policy/eligibility.js";
const context: PolicyContext = {
  ticket: { created_at: new Date("2026-01-08") },
  order: {
    delivered_at: new Date("2026-01-01"),
    eligible_return_until: new Date("2026-01-15"),
  },
  item: {
    sku: "X",
    name: "Tablet",
    category: "tablet",
    quantity: 1,
    final_sale: false,
  },
  tier: "gold",
};
it("caps the policy at seven days and routes late gold requests for review", () => {
  expect(evaluateReturn(context, "defective")).toBe(
    "replacement_or_refund_review",
  );
  const late = { ...context, ticket: { created_at: new Date("2026-01-09") } };
  expect(evaluateReturn(late, "unused")).toBe("goodwill_review");
  expect(evaluateReturn({ ...late, tier: "standard" }, "unused")).toBe(
    "expired",
  );
});
it.each(["software", "gift_card", "download"])("excludes %s", (category) => {
  expect(
    evaluateReturn(
      { ...context, item: { ...context.item, category } },
      "unused",
    ),
  ).toBe("restricted");
});
it("requires delivery and excludes final sale", () => {
  expect(
    evaluateReturn(
      { ...context, order: { ...context.order, delivered_at: null } },
      "unused",
    ),
  ).toBe("not_delivered");
  expect(
    evaluateReturn(
      { ...context, item: { ...context.item, final_sale: true } },
      "unused",
    ),
  ).toBe("restricted");
});

const yearTwo = { ...context, ticket: { created_at: new Date("2027-02-01") } };
it("limits extensions to eligible gold purchases", () => {
  expect(evaluateWarranty(yearTwo, "manufacturing_defect")).toBe(
    "extended_warranty_review",
  );
  expect(
    evaluateWarranty({ ...yearTwo, tier: "standard" }, "manufacturing_defect"),
  ).toBe("expired");
  expect(
    evaluateWarranty(
      { ...yearTwo, item: { ...context.item, final_sale: true } },
      "manufacturing_defect",
    ),
  ).toBe("expired");
});
it("routes safety reports to a specialist regardless of warranty", () => {
  expect(evaluateWarranty({ ...yearTwo, tier: "standard" }, "safety")).toBe(
    "urgent_specialist",
  );
});
it("checks accessory unit price at the INR 3000 threshold", () => {
  const accessory = {
    ...yearTwo,
    item: { ...context.item, category: "accessory" },
  };
  expect(evaluateWarranty(accessory, "manufacturing_defect")).toBe(
    "manual_review",
  );
  expect(evaluateWarranty(accessory, "manufacturing_defect", 2999)).toBe(
    "expired",
  );
  expect(evaluateWarranty(accessory, "manufacturing_defect", 3000)).toBe(
    "extended_warranty_review",
  );
});
it.each(["accident", "misuse", "wear"] as const)("excludes %s", (issue) => {
  expect(evaluateWarranty(context, issue)).toBe("excluded");
});
it("distinguishes standard coverage from an extension", () => {
  expect(
    evaluateWarranty(
      { ...context, item: { ...context.item, final_sale: true } },
      "manufacturing_defect",
    ),
  ).toBe("warranty_review");
  expect(
    evaluateWarranty(
      { ...yearTwo, ticket: { created_at: new Date("2027-07-02") } },
      "manufacturing_defect",
    ),
  ).toBe("expired");
});
