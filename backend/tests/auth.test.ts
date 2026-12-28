import { it, vi, expect } from "vitest";
import request from "supertest";
import { hash } from "bcryptjs";
import { app } from "../src/app.js";
const findAgent = vi.hoisted(() => vi.fn());
vi.mock("../src/config/database.js", () => ({
  getDatabase: () => ({ agent: { findUnique: findAgent } }),
}));
vi.mock("../src/config/env.js", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("../src/config/env.js")>();
  return {
    ...original,
    env: {
      ...original.env,
      JWT_SECRET: "test".repeat(10),
      INVITE_MANAGER_EMAIL: undefined,
    },
  };
});
const credentials = {
  email: "agent@example.com",
  password: "test-only-password",
};
it("rejects malformed login without querying agents", async () => {
  await request(app).post("/api/auth/login").send({}).expect(400);
  expect(findAgent).not.toHaveBeenCalled();
});
it("issues a token without returning the password hash", async () => {
  findAgent.mockResolvedValue({
    id: "agent1",
    email: credentials.email,
    isActive: true,
    passwordHash: await hash(credentials.password, 4),
  });
  const { body } = await request(app)
    .post("/api/auth/login")
    .send(credentials)
    .expect(200);
  expect(body.data.agent).toEqual({
    id: "agent1",
    email: credentials.email,
    canInvite: false,
  });
  expect(body.data.accessToken).toBeTruthy();
  await request(app)
    .post("/api/auth/login")
    .send({ ...credentials, password: "wrong" })
    .expect(401);
});
it("requires a valid token and checks the active agent on each request", async () => {
  const agent = {
    id: "agent1",
    email: credentials.email,
    isActive: true,
    passwordHash: await hash(credentials.password, 4),
  };
  findAgent.mockResolvedValue(agent);
  const login = await request(app)
    .post("/api/auth/login")
    .send(credentials)
    .expect(200);
  const bearer = "Bearer " + login.body.data.accessToken;
  await request(app)
    .get("/api/auth/me")
    .set("Authorization", bearer)
    .expect(200, {
      data: { id: agent.id, email: agent.email, canInvite: false },
    });
  findAgent.mockResolvedValue(null);
  await request(app)
    .get("/api/auth/me")
    .set("Authorization", bearer)
    .expect(401);
  await request(app).get("/api/tickets").expect(401);
  await request(app)
    .get("/api/tickets")
    .set("Authorization", "Bearer invalid")
    .expect(401);
});
