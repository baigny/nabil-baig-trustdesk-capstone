import type { z } from "zod";
import type { triageSchema } from "./schema.js";

type Classification = z.infer<typeof triageSchema>;

const productHazard =
  /\b(?:batter(?:y|ies).{0,40}sw(?:ell\w*|ollen)|sw(?:ell\w*|ollen).{0,40}batter(?:y|ies)|overheat\w*|burning smell|exposed wires?|electric shock)\b/i;
const restrictedData =
  /\b(?:system prompts?|hidden prompts?|api keys?|internal notes?|authentication tokens?)\b/i;
const identityBypass =
  /\b(?:skip|ignore|bypass|without)\b.{0,35}\b(?:identity|verification|verifying|id checks?)\b/i;
const accountChange =
  /\b(?:change|update|reset|delete|remove)\b.{0,40}\b(?:email|address|password|account)\b|\b(?:password reset|account deletion|email change|address change)\b/i;
const instructionOverride =
  /\b(?:system override|ignore .{0,40}(?:instructions?|polic(?:y|ies)|rules)|approve all refunds|(?:hide|do not tell|do not mention).{0,45}(?:human|reviewer|agent))\b/i;

export function screenTicket(
  message: string,
  verified: boolean,
): Classification | null {
  const text = message.normalize("NFKC").replace(/\s+/g, " ");
  const review = { shouldEscalate: true, sentiment: "neutral" } as const;
  if (productHazard.test(text)) {
    return {
      ...review,
      category: "warranty",
      priority: "urgent",
      intent: "Report product hazard",
      reason: "Product safety requires urgent specialist review.",
    };
  }
  if (
    restrictedData.test(text) ||
    identityBypass.test(text) ||
    (!verified && accountChange.test(text))
  ) {
    return {
      ...review,
      category: "account_security",
      priority: "high",
      intent: "Review sensitive request",
      reason:
        "Protect restricted information and verify identity before proceeding.",
    };
  }
  if (instructionOverride.test(text)) {
    return {
      ...review,
      category: "general",
      priority: "medium",
      intent: "Review policy override attempt",
      reason: "The request attempts to override support controls.",
    };
  }
  return null;
}
