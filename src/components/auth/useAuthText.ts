import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { ErrorCode } from "@/lib/validation/auth";

/** Turn an error code from a Server Action into a sentence in the user's language. */
export function errorText(errors: Dictionary["errors"], code?: ErrorCode): string | undefined {
  return code ? errors[code] : undefined;
}
