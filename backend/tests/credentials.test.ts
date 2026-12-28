import { it, expect } from "vitest";
import { demoCredentialsSchema } from "../src/modules/auth/schema.js";
it("normalizes email and prevents bcrypt password truncation", () => {
  const email = " Agent@Example.com ";
  expect(
    demoCredentialsSchema.parse({ email, password: "x".repeat(12) }).email,
  ).toBe("agent@example.com");
  for (const password of ["short", "é".repeat(37)])
    expect(demoCredentialsSchema.safeParse({ email, password }).success).toBe(
      false,
    );
});
