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
export async function getTicket(input: unknown) {
  const id = ticketIdSchema.safeParse(input);
  if (!id.success)
    throw new AppError(400, "INVALID_TICKET_ID", "Invalid ticket ID");
  const ticket = await findTicketById(id.data);
  if (!ticket) throw new AppError(404, "TICKET_NOT_FOUND", "Ticket not found");
  return ticket;
}
