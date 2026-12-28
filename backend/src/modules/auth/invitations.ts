import { randomBytes, createHash } from "node:crypto";
import { hash } from "bcryptjs";
import { z } from "zod";
import { env } from "../../config/env.js";
import {
  findAgentByEmail,
  saveInvitation,
  findInvitation,
  redeemInvitation,
} from "./repository.js";
import { AppError } from "../../shared/http.js";
import { credentialsSchema } from "./schema.js";

const inviteSchema = credentialsSchema.pick({ email: true });
const signupSchema = z.strictObject({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  displayName: z.string().trim().min(1).max(80),
  password: credentialsSchema.shape.password.min(12),
});
function tokenDigest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
function invalidInvite() {
  return new AppError(
    410,
    "INVALID_INVITATION",
    "This invitation is invalid or expired. Ask your manager for a new link.",
  );
}

export async function inviteAgent(
  manager: { id: string; canInvite: boolean },
  input: unknown,
) {
  if (!manager.canInvite)
    throw new AppError(403, "FORBIDDEN", "Manager access required");
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success)
    throw new AppError(400, "INVALID_EMAIL", "Enter a valid agent email.");
  const { email } = parsed.data;

  if (await findAgentByEmail(email))
    throw new AppError(
      409,
      "ACCOUNT_EXISTS",
      "This agent already has an account.",
    );
  const token = randomBytes(32).toString("base64url");
  const values = {
    tokenHash: tokenDigest(token),
    invitedBy: manager.id,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + env.INVITE_TTL_HOURS * 3600000),
  };
  await saveInvitation(email, values);
  return {
    email,
    expiresAt: values.expiresAt,
    inviteUrl: env.FRONTEND_ORIGIN + "/signup#invite=" + token,
  };
}

export async function registerAgent(input: unknown) {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success)
    throw new AppError(
      400,
      "INVALID_SIGNUP",
      "Check your link, name and password (12 characters minimum, 72 bytes maximum).",
    );
  const { token, displayName, password } = parsed.data;

  const tokenHash = tokenDigest(token);
  const invitation = await findInvitation(tokenHash);
  if (
    !invitation ||
    invitation.expiresAt <= new Date() ||
    !invitation.inviter.isActive ||
    invitation.inviter.email !== env.INVITE_MANAGER_EMAIL ||
    invitation.email === env.INVITE_MANAGER_EMAIL
  )
    throw invalidInvite();
  const passwordHash = await hash(password, 12);
  if (
    !(await redeemInvitation(
      tokenHash,
      invitation.email,
      displayName,
      passwordHash,
    ))
  )
    throw invalidInvite();
  return { email: invitation.email };
}
