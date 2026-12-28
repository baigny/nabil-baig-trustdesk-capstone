import "dotenv/config";
import { createDatabase } from "../config/database.js";
import { loadFixtures } from "./fixtures.js";

const data = loadFixtures();
const db = createDatabase();
try {
  const inserted = await db.$transaction([
    db.customer.createMany({ data: data.customers, skipDuplicates: true }),
    db.order.createMany({ data: data.orders, skipDuplicates: true }),
    db.ticket.createMany({ data: data.tickets, skipDuplicates: true }),
    db.knowledgeDocument.createMany({
      data: data.documents,
      skipDuplicates: true,
    }),
    db.tool.createMany({ data: data.tools, skipDuplicates: true }),
  ]);
  console.log(
    "Inserted rows:",
    inserted.reduce((sum, row) => sum + row.count, 0),
  );
} finally {
  await db.$disconnect();
}
