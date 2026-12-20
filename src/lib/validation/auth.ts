import { z } from "zod";

// Messages here are ERROR CODES, not sentences. The form looks the code up in
// messages/<language>.json (errors.*), so errors appear in the user's language.
export const errorCodes = [
  "required",
  "invalidEmail",
  "passwordShort",
  "nameTooLong",
  "invalidCredentials",
  "emailInUse",
  "notConfigured",
  "unknown",
] as const;
export type ErrorCode = (typeof errorCodes)[number];

const email = z.string().trim().min(1, "required").pipe(z.email("invalidEmail"));
const password = z.string().min(8, "passwordShort");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "required"),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(1, "required").max(100, "nameTooLong"),
  email,
  password,
  preferredLanguage: z.enum(["en", "kn", "hi"]),
  ageGroup: z.enum(["student", "adult", "senior", ""]).transform((v) => v || null),
});

export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ password });
