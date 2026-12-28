import type { RequestHandler } from "express";
import { success } from "../../shared/http.js";
import { listTickets, getTicket } from "./service.js";
export const list: RequestHandler = async (req, res) => {
  res.json(success(await listTickets(req.query)));
};
export const detail: RequestHandler = async (req, res) => {
  res.json(success(await getTicket(req.params.ticketId)));
};
