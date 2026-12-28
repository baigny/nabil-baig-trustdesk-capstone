BEGIN;
ALTER TABLE "Order"
 ADD CONSTRAINT "order_total_nonnegative" CHECK ("total" >= 0),
 ADD CONSTRAINT "order_delivery_sequence" CHECK ("delivered_at" >= "placed_at"),
 ADD CONSTRAINT "order_return_sequence" CHECK ("eligible_return_until" >= "delivered_at");
ALTER TABLE "AgentInvitation" ADD CONSTRAINT "invite_valid_duration" CHECK ("expires_at" > "created_at");
CREATE INDEX "AgentInvitation_invited_by_idx" ON "AgentInvitation"("invited_by");
CREATE INDEX "Ticket_created_at_ticket_id_idx" ON "Ticket"("created_at" DESC, "ticket_id");
COMMIT;
