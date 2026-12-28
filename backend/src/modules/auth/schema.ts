import { z } from "zod";
export const credentialsSchema = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z
    .string()
    .min(1)
    .max(72)
    .refine((value) => Buffer.byteLength(value) <= 72),
});
export const demoCredentialsSchema = credentialsSchema.refine(
  ({ password }) => password.length >= 12,
  "Use a demo password of at least 12 characters",
);
