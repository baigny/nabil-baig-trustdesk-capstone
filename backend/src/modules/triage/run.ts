import {
  loadTriageTicket,
  recordTriageRun,
  type RunContext,
} from "./repository.js";
import { screenTicket } from "./screening.js";
import { AppError } from "../../shared/http.js";
import { classifyTicket, type TriageProvider } from "./service.js";

export async function runTriage(context: RunContext, provider: TriageProvider) {
  const ticket = await loadTriageTicket(context.ticketId);
  if (!ticket) throw new AppError(404, "TICKET_NOT_FOUND", "Ticket not found");
  const { subject, body, customer } = ticket;
  const message = [subject, body].join("\n");
  const blocked = screenTicket(message, customer.verified);
  let classification;
  try {
    classification = blocked ?? (await classifyTicket(message, provider));
    if (!customer.verified && classification.category === "account_security") {
      classification = {
        ...classification,
        shouldEscalate: true,
        reason: "Account security requires identity verification.",
      };
    }
  } catch (error) {
    await recordTriageRun(context, null);
    throw error;
  }

  const run = await recordTriageRun(context, classification, blocked !== null);
  return {
    runId: run.id,
    createdAt: run.createdAt,
    ...classification,
    nextAction: classification.shouldEscalate
      ? "human_review"
      : "retrieve_policy",
  };
}
