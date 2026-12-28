import { Router } from "express";
import { triageTicket } from "../triage/controller.js";
import { list, detail } from "./controller.js";
export const ticketsRouter = Router();
ticketsRouter.get("/", list);
ticketsRouter.get("/:ticketId", detail);
ticketsRouter.post("/:ticketId/triage", triageTicket);
