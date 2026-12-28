// Only run against a fresh disposable CI database.
import "dotenv/config";
import assert from "node:assert/strict";
import { createDatabase } from "../src/config/database.js";
import { loadFixtures } from "../src/seed/fixtures.js";
const db = createDatabase();
const fixtures = loadFixtures();
try {
  assert.deepEqual(
    await Promise.all([
      db.customer.count(),
      db.order.count(),
      db.ticket.count(),
      db.knowledgeDocument.count(),
      db.tool.count(),
    ]),
    [6, 6, 8, 8, 6],
  );
  for (const ticket of fixtures.tickets) {
    assert.deepEqual(
      await db.ticket.findUniqueOrThrow({
        where: { ticket_id: ticket.ticket_id },
      }),
      ticket,
    );
  }
  for (const doc of fixtures.documents) {
    const saved = await db.knowledgeDocument.findUniqueOrThrow({
      where: { doc_id: doc.doc_id },
    });
    assert.equal(saved.content, doc.content);
  }
  const ticket = await db.ticket.findUniqueOrThrow({
    where: { ticket_id: "tkt_9001" },
  });
  await assert.rejects(
    db.ticket.create({
      data: { ...ticket, ticket_id: "ownership-test", customer_id: "cus_1002" },
    }),
    { code: "P2003" },
  );
} finally {
  await db.$disconnect();
}
