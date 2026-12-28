-- CreateEnum
CREATE TYPE "RunStatus" AS ENUM ('completed', 'failed');

-- CreateTable
CREATE TABLE "AgentRun" (
    "run_id" TEXT NOT NULL,
    "ticket_id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "run_type" TEXT NOT NULL,
    "status" "RunStatus" NOT NULL,
    "retrieved_doc_ids" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tool_calls" JSONB NOT NULL DEFAULT '[]',
    "guardrail_results" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentRun_pkey" PRIMARY KEY ("run_id")
);

-- CreateTable
CREATE TABLE "TicketTriage" (
    "run_id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "sentiment" TEXT NOT NULL,
    "intent" TEXT NOT NULL,
    "should_escalate" BOOLEAN NOT NULL,
    "reason_summary" TEXT NOT NULL,

    CONSTRAINT "TicketTriage_pkey" PRIMARY KEY ("run_id")
);

-- CreateIndex
CREATE INDEX "AgentRun_ticket_id_created_at_idx" ON "AgentRun"("ticket_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "AgentRun_agent_id_idx" ON "AgentRun"("agent_id");

-- AddForeignKey
ALTER TABLE "AgentRun" ADD CONSTRAINT "AgentRun_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "Ticket"("ticket_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentRun" ADD CONSTRAINT "AgentRun_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "Agent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketTriage" ADD CONSTRAINT "TicketTriage_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "AgentRun"("run_id") ON DELETE RESTRICT ON UPDATE CASCADE;
