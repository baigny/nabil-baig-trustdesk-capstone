import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { app } from "../src/app.js";
import { getDatabase, disconnectDatabase } from "../src/config/database.js";
const api = request(app);
const email = randomUUID() + "@example.com";
const password = randomUUID();
try {
  const manager = await api
    .post("/api/auth/login")
    .send({
      email: process.env.DEMO_AGENT_EMAIL,
      password: process.env.DEMO_AGENT_PASSWORD,
    })
    .expect(200);
  const invite = () =>
    api
      .post("/api/auth/invitations")
      .set("Authorization", "Bearer " + manager.body.data.accessToken)
      .send({ email });
  async function issue() {
    const { body } = await invite().expect(201);
    const token = new URLSearchParams(
      new URL(body.data.inviteUrl).hash.slice(1),
    ).get("invite");
    assert.ok(token);
    return token;
  }
  const accept = (token: string) =>
    api
      .post("/api/auth/signup")
      .send({ displayName: "New agent", token, password });
  const expired = await issue();
  await getDatabase().agentInvitation.update({
    where: { email },
    data: { createdAt: new Date(0), expiresAt: new Date(1) },
  });
  await accept(expired).expect(410);
  const replaced = await issue();
  const current = await issue();
  await accept(replaced).expect(410);
  const results = await Promise.all([accept(current), accept(current)]);
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 410]);
  await accept(current).expect(410);
  await invite().expect(409);
  const login = await api
    .post("/api/auth/login")
    .send({ email, password })
    .expect(200);
  assert.equal(login.body.data.agent.displayName, "New agent");
  assert.equal(login.body.data.agent.canInvite, false);
  const header = "Bearer " + login.body.data.accessToken;
  await api.get("/api/tickets").set("Authorization", header).expect(200);
  await api
    .post("/api/auth/invitations")
    .set("Authorization", header)
    .send({ email })
    .expect(403);
} finally {
  await getDatabase().agentInvitation.deleteMany({ where: { email } });
  await getDatabase().agent.deleteMany({ where: { email } });
  await disconnectDatabase();
}
