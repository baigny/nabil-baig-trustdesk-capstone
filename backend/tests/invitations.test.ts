import { expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { inviteAgent } from "../src/modules/auth/invitations.js";
it("restricts invitations to managers", async () => {
  await request(app).post("/api/auth/invitations").expect(401);
  await expect(
    inviteAgent({ id: "agent", canInvite: false }, {}),
  ).rejects.toMatchObject({ status: 403 });
});
it("rejects passwords that bcrypt would truncate and injected role or email fields", async () => {
  const signup = {
    token: "a".repeat(43),
    displayName: "Test",
    password: "long-test-password",
  };
  for (const extra of [
    { password: "short" },
    { password: "é".repeat(37) },
    { displayName: "  " },
    { email: "agent@example.com" },
    { canInvite: true },
    { token: "" },
  ]) {
    await request(app)
      .post("/api/auth/signup")
      .send({ ...signup, ...extra })
      .expect(400);
  }
});
