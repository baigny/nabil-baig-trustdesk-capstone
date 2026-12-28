import { getDatabase } from "../../config/database.js";
import type { Prisma } from "../../generated/prisma/client.js";
export function findAgentByEmail(email: string) {
  return getDatabase().agent.findUnique({ where: { email } });
}
export function findAgentById(id: string) {
  return getDatabase().agent.findUnique({
    where: { id },
    select: { id: true, email: true, displayName: true, isActive: true },
  });
}
export function saveInvitation(
  email: string,
  values: Omit<Prisma.AgentInvitationUncheckedCreateInput, "email">,
) {
  return getDatabase().agentInvitation.upsert({
    where: { email },
    create: { email, ...values },
    update: values,
  });
}
export function findInvitation(tokenHash: string) {
  return getDatabase().agentInvitation.findUnique({
    where: { tokenHash },
    select: {
      email: true,
      expiresAt: true,
      inviter: { select: { email: true, isActive: true } },
    },
  });
}
export async function redeemInvitation(
  tokenHash: string,
  email: string,
  displayName: string,
  passwordHash: string,
) {
  return getDatabase().$transaction(async (tx) => {
    const claimed = await tx.agentInvitation.deleteMany({
      where: { tokenHash, email, expiresAt: { gt: new Date() } },
    });
    if (!claimed.count) return false;
    const created = await tx.agent.createMany({
      data: [{ email, displayName, passwordHash }],
      skipDuplicates: true,
    });
    return created.count === 1;
  });
}
