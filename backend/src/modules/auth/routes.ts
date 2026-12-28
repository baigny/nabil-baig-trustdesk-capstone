import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAgent } from "../../middlewares/authenticate.js";
import { AppError } from "../../shared/http.js";
import { signIn, invite, signup, profile } from "./controller.js";
function throttle(limit: number, code: string, skipSuccessfulRequests = false) {
  return rateLimit({
    windowMs: 60000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler: (_req, _res, next) =>
      next(new AppError(429, code, "Try again later")),
  });
}
export const authRouter = Router();
authRouter.post("/login", throttle(10, "LOGIN_LIMIT", true), signIn);
authRouter.post("/signup", throttle(15, "SIGNUP_LIMIT"), signup);
authRouter.post("/invitations", requireAgent, invite);
authRouter.get("/me", requireAgent, profile);
