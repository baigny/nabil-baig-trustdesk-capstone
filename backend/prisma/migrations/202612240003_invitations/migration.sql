-- AlterTable
ALTER TABLE "Agent" ADD COLUMN     "display_name" TEXT;

-- CreateTable
CREATE TABLE "AgentInvitation" (
    "email" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "invited_by" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentInvitation_pkey" PRIMARY KEY ("email")
);

-- CreateIndex
CREATE UNIQUE INDEX "AgentInvitation_token_hash_key" ON "AgentInvitation"("token_hash");

-- AddForeignKey
ALTER TABLE "AgentInvitation" ADD CONSTRAINT "AgentInvitation_invited_by_fkey" FOREIGN KEY ("invited_by") REFERENCES "Agent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
