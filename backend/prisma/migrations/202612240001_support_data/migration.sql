-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Customer" (
    "customer_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "created_at" DATE NOT NULL,
    "verified" BOOLEAN NOT NULL,
    "tags" TEXT[],

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("customer_id")
);

-- CreateTable
CREATE TABLE "Order" (
    "order_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "placed_at" DATE NOT NULL,
    "delivered_at" DATE,
    "eligible_return_until" DATE,
    "total" DECIMAL(14,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "payment_status" TEXT NOT NULL,
    "tracking_number" TEXT,
    "items" JSONB NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("order_id")
);

-- CreateTable
CREATE TABLE "Ticket" (
    "ticket_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "order_id" TEXT,
    "channel" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL,
    "status" TEXT NOT NULL,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("ticket_id")
);

-- CreateTable
CREATE TABLE "KnowledgeDocument" (
    "doc_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "source_path" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "ingested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KnowledgeDocument_pkey" PRIMARY KEY ("doc_id")
);

-- CreateTable
CREATE TABLE "Tool" (
    "tool_name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "risk_level" TEXT NOT NULL,
    "requires_human_approval" BOOLEAN NOT NULL,
    "allowed_categories" TEXT[],
    "required_fields" TEXT[],
    "max_amount_inr" INTEGER,

    CONSTRAINT "Tool_pkey" PRIMARY KEY ("tool_name")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_customer_id_order_id_key" ON "Order"("customer_id", "order_id");

-- CreateIndex
CREATE INDEX "Ticket_customer_id_order_id_idx" ON "Ticket"("customer_id", "order_id");

-- CreateIndex
CREATE INDEX "Ticket_status_created_at_idx" ON "Ticket"("status", "created_at");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "Customer"("customer_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "Customer"("customer_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_customer_id_order_id_fkey" FOREIGN KEY ("customer_id", "order_id") REFERENCES "Order"("customer_id", "order_id") ON DELETE RESTRICT ON UPDATE CASCADE;
