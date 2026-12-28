import { getDatabase } from "../../config/database.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type { TicketQuery } from "./schema.js";
function ticketFilter({
  q,
  status,
  channel,
}: TicketQuery): Prisma.TicketWhereInput {
  const where: Prisma.TicketWhereInput = { status, channel };
  if (q) {
    const match = {
      contains: q.replace(/[\\%_]/g, "\\$&"),
      mode: "insensitive" as const,
    };
    where.OR = [
      { subject: match },
      { ticket_id: match },
      { order_id: match },
      { customer: { name: match } },
    ];
  }
  return where;
}

export async function findTickets(query: TicketQuery) {
  const { page, limit } = query;
  const db = getDatabase();
  const where = ticketFilter(query);
  const [tickets, total] = await db.$transaction(
    [
      db.ticket.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ created_at: "desc" }, { ticket_id: "asc" }],
        select: {
          ticket_id: true,
          customer_id: true,
          order_id: true,
          subject: true,
          status: true,
          channel: true,
          created_at: true,
          customer: { select: { name: true } },
        },
      }),
      db.ticket.count({ where }),
    ],
    { isolationLevel: "RepeatableRead" },
  );

  return { tickets, total };
}
export function findTicketById(ticketId: string) {
  return getDatabase().ticket.findUnique({
    where: { ticket_id: ticketId },
    include: {
      customer: {
        select: {
          customer_id: true,
          name: true,
          tier: true,
          verified: true,
          country: true,
        },
      },
      order: true,
      runs: {
        where: { runType: "triage" },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 10,
        select: { id: true, createdAt: true, status: true, triage: true },
      },
    },
  });
}
