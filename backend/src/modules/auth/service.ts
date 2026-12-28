import { compare, hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { findAgentByEmail, findAgentById } from "./repository.js";
import { AppError } from "../../shared/http.js";
import { credentialsSchema } from "./schema.js";

function agentProfile(agent: {
  id: string;
  email: string;
  displayName: string | null;
}) {
  return {
    id: agent.id,
    email: agent.email,
    displayName: agent.displayName,
    canInvite: agent.email === env.INVITE_MANAGER_EMAIL,
  };
}
const TOKEN_ISSUER = "trustdesk";
const TOKEN_AUDIENCE = "support-agent";
function signingKey() {
  if (!env.JWT_SECRET)
    throw new AppError(503, "AUTH_UNAVAILABLE", "Authentication unavailable");
  return env.JWT_SECRET;
}
// Keep the password comparison cost similar when an email is unknown.
let fallbackHash: Promise<string> | undefined;
export async function login(input: unknown) {
  const credentials = credentialsSchema.safeParse(input);
  if (!credentials.success)
    throw new AppError(
      400,
      "INVALID_INPUT",
      "Valid email and password required",
    );
  const secret = signingKey();
  const { email, password } = credentials.data;
  const agent = await findAgentByEmail(email);
  fallbackHash ??= hash(randomUUID(), 12);
  const matches = await compare(
    password,
    agent?.passwordHash ?? (await fallbackHash),
  );
  if (!agent?.isActive || !matches)
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  const accessToken = jwt.sign({}, secret, {
    algorithm: "HS256",
    subject: agent.id,
    issuer: TOKEN_ISSUER,
    audience: TOKEN_AUDIENCE,
    expiresIn: env.JWT_TTL_SECONDS,
  });
  return {
    accessToken,
    expiresIn: env.JWT_TTL_SECONDS,
    agent: agentProfile(agent),
  };
}
export async function authenticateAgent(header: string | undefined) {
  const token = header?.match(/^Bearer ([^ ]+)$/i)?.[1];
  const unauthorized = new AppError(
    401,
    "UNAUTHORIZED",
    "Valid agent token required",
  );
  if (!token) throw unauthorized;
  const secret = signingKey();
  let subject: string;
  try {
    const claims = jwt.verify(token, secret, {
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
      algorithms: ["HS256"],
    });
    if (typeof claims === "string" || !claims.sub || !claims.exp)
      throw unauthorized;
    subject = claims.sub;
  } catch {
    throw unauthorized;
  }
  const agent = await findAgentById(subject);
  if (!agent?.isActive) throw unauthorized;
  return agentProfile(agent);
}
