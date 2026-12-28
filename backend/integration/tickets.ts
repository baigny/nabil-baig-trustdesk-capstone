import "dotenv/config";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../src/app.js";
import { disconnectDatabase } from "../src/config/database.js";
const api = request(app);
try {
  const credentials = {
    email: process.env.DEMO_AGENT_EMAIL,
    password: process.env.DEMO_AGENT_PASSWORD,
  };
  await api.get("/api/tickets/tkt_9001").expect(401);
  await api
    .post("/api/auth/login")
    .send({ ...credentials, password: "incorrect" })
    .expect(401);
  const login = await api.post("/api/auth/login").send(credentials).expect(200);
  const get = (path: string) =>
    api
      .get("/api/tickets" + path)
      .set("Authorization", "Bearer " + login.body.data.accessToken);
  const first = (await get("?limit=2").expect(200)).body.data;
  const second = (await get("?page=2&limit=2").expect(200)).body.data;
  assert.equal(first.total, 8);
  assert.equal(first.tickets.length, 2);
  assert.equal(
    new Set(
      [...first.tickets, ...second.tickets].map((ticket) => ticket.ticket_id),
    ).size,
    4,
  );
  const filtered = (
    await get("?q=EarBuds&channel=email&status=open").expect(200)
  ).body.data;
  assert.equal(filtered.total, 1);
  assert.equal(filtered.tickets[0].ticket_id, "tkt_9001");
  assert.equal((await get("?q=%25").expect(200)).body.data.total, 0);
  await get("?limit=0").expect(400);
  await get("/invalid").expect(400);
  await get("/tkt_999999").expect(404);
  const ticket = (await get("/tkt_9001").expect(200)).body.data;
  assert.equal(ticket.customer.customer_id, "cus_1001");
  assert.equal(ticket.order.order_id, "ord_5001");
  assert.ok(!("expected_category" in ticket) && !("email" in ticket.customer));
} finally {
  await disconnectDatabase();
}
