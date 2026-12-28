import type { TriageProvider } from "./service.js";

const rules = [
  {
    pattern:
      /\b(?:double charge|charged twice|two charges|duplicate charge)\b/i,
    category: "billing",
    priority: "high",
    intent: "Check duplicate charge",
  },
  {
    pattern: /\b(?:refund|replacement|return)\b/i,
    category: "refund",
    priority: "medium",
    intent: "Review return or replacement",
  },
  {
    pattern: /\b(?:tracking|shipment|delivery|shipping)\b/i,
    category: "shipping",
    priority: "medium",
    intent: "Check shipment status",
  },
  {
    pattern: /\bwarranty\b/i,
    category: "warranty",
    priority: "medium",
    intent: "Check warranty coverage",
  },
] as const;

export const offlineProvider: TriageProvider = async (message) => {
  const matches = rules.filter(({ pattern }) => pattern.test(message));
  const match = matches.length === 1 ? matches[0] : undefined;
  return {
    category: match?.category ?? "general",
    priority: match?.priority ?? "medium",
    sentiment: /\b(?:angry|frustrated|upset)\b/i.test(message)
      ? "frustrated"
      : "neutral",
    intent: match?.intent ?? "Clarify request",
    shouldEscalate: !match,
    reason: match
      ? "Offline keyword match: " + match.intent
      : "Offline rules could not identify a single issue.",
  };
};
