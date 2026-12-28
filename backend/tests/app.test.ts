import { it, expect } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { environment } from "../src/config/env.js";
it("reports liveness", async () => {
  await request(app).get("/health").expect(200, { status: "ok" });
});
it("rejects unknown routes", async () => {
  await request(app)
    .get("/missing")
    .expect(404, { error: { code: "NOT_FOUND", message: "Route not found" } });
});
it("does not echo malformed input", async () => {
  await request(app)
    .post("/")
    .type("json")
    .send("{secret")
    .expect(400, { error: { code: "INVALID_JSON", message: "Invalid JSON" } });
});
it("limits request size", async () => {
  await request(app)
    .post("/")
    .send({
      text: "x".repeat(environment.parse(process.env).JSON_LIMIT_KB * 1024 + 1),
    })
    .expect(413);
});
it.each(["0", "65536", "invalid"])("rejects invalid port %s", (PORT) => {
  expect(environment.safeParse({ PORT }).success).toBe(false);
});
it("publishes the health contract", async () => {
  const { body } = await request(app).get("/openapi.json").expect(200);
  expect(body.paths["/health"].get.responses["200"]).toBeDefined();
});
it("rejects wrong service protocols", () => {
  expect(
    environment.safeParse({ DATABASE_URL: "https://localhost" }).success,
  ).toBe(false);
  expect(
    environment.safeParse({ REDIS_URL: "postgres://localhost" }).success,
  ).toBe(false);
});
it("assigns unique IDs even on failed requests", async () => {
  const a = await request(app).get("/health");
  const b = await request(app).get("/missing");
  expect(a.headers["x-request-id"]).toMatch(/^[a-f0-9-]{36}$/);
  expect(b.headers["x-request-id"]).toBeTruthy();
  expect(b.headers["x-request-id"]).not.toBe(a.headers["x-request-id"]);
});
it("only permits the configured browser origin", async () => {
  const origin = environment.parse(process.env).FRONTEND_ORIGIN;
  await request(app)
    .get("/health")
    .set("Origin", origin)
    .expect("Access-Control-Allow-Origin", origin);
  const response = await request(app)
    .get("/health")
    .set("Origin", "https://untrusted.invalid");
  expect(response.headers["access-control-allow-origin"]).toBeUndefined();
});
it("documents bearer authentication on both ticket endpoints", async () => {
  const { body } = await request(app).get("/openapi.json").expect(200);
  for (const path of ["/api/tickets", "/api/tickets/{ticketId}"])
    expect(body.paths[path].get.security).toEqual([{ bearerAuth: [] }]);
});
