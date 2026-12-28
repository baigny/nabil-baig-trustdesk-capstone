import { it, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { checkServices } from "../src/readiness.js";
vi.mock("../src/readiness.js", () => ({ checkServices: vi.fn() }));
it("reports readiness when both services respond", async () => {
  vi.mocked(checkServices).mockResolvedValueOnce();
  await request(app)
    .get("/ready")
    .expect(200, { data: { status: "ready" } });
});
it("keeps liveness independent of outages", async () => {
  vi.mocked(checkServices).mockRejectedValueOnce(new Error("private"));
  await request(app)
    .get("/ready")
    .expect(503, {
      error: { code: "NOT_READY", message: "Required services unavailable" },
    });
  await request(app).get("/health").expect(200);
});
