import { Router } from "express";
import { list, detail } from "./controller.js";
export const ticketsRouter = Router();
ticketsRouter.get("/", list);
ticketsRouter.get("/:ticketId", detail);
