import "dotenv/config";
import { hash } from "bcryptjs";
import { createDatabase } from "../config/database.js";
import { demoCredentialsSchema } from "../modules/auth/schema.js";
const credentials = demoCredentialsSchema.safeParse({
  email: process.env.DEMO_AGENT_EMAIL,
  password: process.env.DEMO_AGENT_PASSWORD,
});
if (!credentials.success)
  throw new Error(
    "Configure DEMO_AGENT_EMAIL and DEMO_AGENT_PASSWORD (12 characters minimum, 72 bytes maximum)",
  );
const { email, password } = credentials.data;
const db = createDatabase();
try {
  const passwordHash = await hash(password, 12);
  const result = await db.agent.createMany({
    data: [{ email, passwordHash }],
    skipDuplicates: true,
  });
  console.log(result.count ? "Demo agent created" : "Existing agent unchanged");
} finally {
  await db.$disconnect();
}
