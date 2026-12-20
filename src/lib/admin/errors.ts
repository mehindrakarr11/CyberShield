import type { ErrorCode } from "./types";

/** Turn a database error into one of our friendly error codes (explained in messages/*.json). */
export function mapSaveError(
  error: { code?: string; message?: string },
  /** what a duplicate value means for this item (a taken slug, or a taken badge code) */
  duplicate: ErrorCode = "slugTaken",
): ErrorCode {
  switch (error.code) {
    case "42501": // not allowed (not an admin / row-level security)
      return "notAllowed";
    case "23505": // unique violation: the slug is already used
      return duplicate;
    case "23503": // foreign key: a question/option that learners answered cannot be removed
      return "inUse";
    case "23514": // check constraint
      return /requires_review/.test(error.message ?? "") ? "needReview" : "invalid";
    case "22P02": // bad value (for example a malformed id)
    case "22007":
      return "invalid";
    default:
      return "saveFailed";
  }
}
