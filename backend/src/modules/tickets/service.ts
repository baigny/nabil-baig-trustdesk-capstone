import { ticketIdSchema, ticketQuerySchema } from "./schema.js";
import { findTickets, findTicketById } from "./repository.js";
import { AppError } from "../../shared/http.js";
export async function listTickets(input: unknown) {
  const query = ticketQuerySchema.safeParse(input);
  if (!query.success)
    throw new AppError(400, "INVALID_QUERY", "Invalid ticket query");
  const { page, limit } = query.data;
  return { ...(await findTickets(query.data)), page, limit };
}
export function parseTicketId(input: unknown) {
  const id = ticketIdSchema.safeParse(input);
  if (!id.success)
    throw new AppError(400, "INVALID_TICKET_ID", "Invalid ticket ID");
  return id.data;
}
export async function getTicket(input: unknown) {
  const ticket = await findTicketById(parseTicketId(input));
  if (!ticket) throw new AppError(404, "TICKET_NOT_FOUND", "Ticket not found");
  const { runs, ...detail } = ticket;
  return {
    ...detail,
    triage_runs: runs.map(({ id, createdAt, status, triage }) => ({
      run_id: id,
      created_at: createdAt,
      status,
      ...(triage && {
        category: triage.category,
        priority: triage.priority,
        sentiment: triage.sentiment,
        intent: triage.intent,
        should_escalate: triage.shouldEscalate,
        reason_summary: triage.reason,
      }),
    })),
  };
}
