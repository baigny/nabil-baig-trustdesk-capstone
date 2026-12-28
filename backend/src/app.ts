import { requireAgent } from "./middlewares/authenticate.js";
import { authRouter } from "./modules/auth/routes.js";
import { ticketsRouter } from "./modules/tickets/routes.js";
import swagger from "swagger-ui-express";
import { openapi } from "./docs/openapi.js";
import express from "express";
import { randomUUID } from "node:crypto";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { checkServices } from "./readiness.js";
import { success, AppError, handleError } from "./shared/http.js";

export const app = express();
app.use(helmet());
app.use(
  pinoHttp({
    level: env.LOG_LEVEL,
    genReqId: (_req, res) => {
      const id = randomUUID();
      res.setHeader("X-Request-Id", id);
      return id;
    },
    wrapSerializers: false,
    serializers: {
      req: (req) => ({ id: req.id, method: req.method }),
      res: (res) => ({ statusCode: res.statusCode }),
      err: (error) => ({ name: error.name }),
    },
  }),
);
app.use(
  cors({ origin: [env.FRONTEND_ORIGIN], exposedHeaders: ["X-Request-Id"] }),
);
app.use(express.json({ limit: env.JSON_LIMIT_KB * 1024 }));
app.use("/api/auth", authRouter);
app.use("/api", requireAgent);
app.use("/api/tickets", ticketsRouter);
app.get("/openapi.json", (_req, res) => res.json(openapi));
app.use(
  "/docs",
  swagger.serve,
  swagger.setup(openapi, { swaggerOptions: { validatorUrl: null } }),
);
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.get("/ready", async (_req, res) => {
  try {
    await checkServices();
  } catch {
    throw new AppError(503, "NOT_READY", "Required services unavailable");
  }
  res.json(success({ status: "ready" }));
});
app.use((_req, _res, next) =>
  next(new AppError(404, "NOT_FOUND", "Route not found")),
);
app.use(handleError);
