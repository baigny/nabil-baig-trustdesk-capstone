import type { RequestHandler } from "express";
import { success } from "../../shared/http.js";
import { login } from "./service.js";
import { inviteAgent, registerAgent } from "./invitations.js";
export const signIn: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "no-store").json(success(await login(req.body)));
};
export const invite: RequestHandler = async (req, res) => {
  res.status(201).json(success(await inviteAgent(res.locals.agent, req.body)));
};
export const signup: RequestHandler = async (req, res) => {
  res
    .set("Cache-Control", "no-store")
    .status(201)
    .json(success(await registerAgent(req.body)));
};
export const profile: RequestHandler = (_req, res) => {
  res.json(success(res.locals.agent));
};
