import { expect, it, vi } from "vitest";
import { classifyTicket } from "../src/modules/triage/service.js";

const classification = {
  category: "shipping",
  priority: "medium",
  sentiment: "neutral",
  intent: "Track delivery",
  shouldEscalate: false,
  reason: "Customer requested a tracking update.",
};

it("passes only the trimmed message to the provider", async () => {
  const provider = vi.fn().mockResolvedValue(classification);
  await expect(
    classifyTicket("  Where is my order? ", provider),
  ).resolves.toEqual(classification);
  expect(provider).toHaveBeenCalledWith("Where is my order?");
});

it("rejects empty messages before calling the provider", async () => {
  const provider = vi.fn();
  await expect(classifyTicket(" ", provider)).rejects.toThrow();
  expect(provider).not.toHaveBeenCalled();
});

it.each([
  { category: "other" },
  { priority: "critical" },
  { shouldEscalate: "false" },
  { reason: " " },
  { tool: "issue_coupon" },
  { sentiment: undefined },
])("rejects invalid provider fields %j", async (fields) => {
  await expect(
    classifyTicket("Track delivery", async () => ({
      ...classification,
      ...fields,
    })),
  ).rejects.toThrow();
});
