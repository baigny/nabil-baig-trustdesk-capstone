import type { RequestHandler } from "express";
import { authenticateAgent } from "../modules/auth/service.js";
export const requireAgent: RequestHandler = async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.locals.agent = await authenticateAgent(req.get("authorization"));
  next();
};
