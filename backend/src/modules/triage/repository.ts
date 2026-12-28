import { getDatabase } from "../../config/database.js";
import type { classifyTicket } from "./service.js";

export type RunContext = { ticketId: string; agentId: string };
type Classification = Awaited<ReturnType<typeof classifyTicket>>;

export function loadTriageTicket(ticketId: string) {
  return getDatabase().ticket.findUnique({
    where: { ticket_id: ticketId },
    select: {
      subject: true,
      body: true,
      customer: { select: { verified: true } },
    },
  });
}

export function recordTriageRun(
  { ticketId, agentId }: RunContext,
  classification: Classification | null,
  screened = false,
) {
  return getDatabase().agentRun.create({
    data: {
      ticketId,
      agentId,
      runType: "triage",
      status: classification ? "completed" : "failed",
      guardrailResults: [
        { check: "ticket_screening", outcome: screened ? "blocked" : "passed" },
      ],
      ...(classification && { triage: { create: classification } }),
    },
    select: { id: true, createdAt: true },
  });
}
