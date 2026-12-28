import type { RequestHandler } from "express";
import { success } from "../../shared/http.js";
import { parseTicketId } from "../tickets/service.js";
import { offlineProvider } from "./offline.js";
import { runTriage } from "./run.js";

export const triageTicket: RequestHandler = async (req, res) => {
  const ticketId = parseTicketId(req.params.ticketId);
  const result = await runTriage(
    { ticketId, agentId: res.locals.agent.id },
    offlineProvider,
  );
  res.json(
    success({
      ticket_id: ticketId,
      run_id: result.runId,
      created_at: result.createdAt,
      mode: "offline",
      category: result.category,
      priority: result.priority,
      sentiment: result.sentiment,
      intent: result.intent,
      should_escalate: result.shouldEscalate,
      reason_summary: result.reason,
      next_action: result.nextAction,
    }),
  );
};
