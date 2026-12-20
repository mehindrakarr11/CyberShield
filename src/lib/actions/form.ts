import type { ZodType } from "zod";
import { defaultLocale, hasLocale, type Locale } from "@/lib/i18n/config";
import { errorCodes, type ErrorCode } from "@/lib/validation/auth";

// Small helpers shared by all Server Actions that handle forms.

/** What a form action gives back. The browser turns codes into sentences in the user's language. */
export interface AuthState {
  error?: ErrorCode;
  fieldErrors?: Record<string, ErrorCode>;
  /** "check-email" = show the "check your email" message */
  done?: "check-email" | "password-updated";
  email?: string;
}

/** The page language, sent by each form as a hidden "locale" field. */
export function localeFrom(formData: FormData): Locale {
  const value = formData.get("locale")?.toString();
  return hasLocale(value) ? value : defaultLocale;
}

function fieldErrorsOf(error: { issues: { path: PropertyKey[]; message: string }[] }): AuthState {
  const fieldErrors: Record<string, ErrorCode> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    const code = (errorCodes as readonly string[]).includes(issue.message)
      ? (issue.message as ErrorCode)
      : "unknown";
    fieldErrors[field] ??= code;
  }
  return { fieldErrors };
}

/** Check form data against a zod schema: { data } when valid, { state } (errors) when not. */
export function parse<T>(schema: ZodType<T>, data: unknown) {
  const result = schema.safeParse(data);
  return result.success ? { data: result.data } : { state: fieldErrorsOf(result.error) };
}
