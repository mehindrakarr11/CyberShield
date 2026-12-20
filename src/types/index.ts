export type { Locale } from "@/lib/i18n/config";
export type { TranslatedText } from "@/lib/i18n/localized";

export type Role = "learner" | "admin";
export type AgeGroup = "student" | "adult" | "senior";
export type ContentStatus = "draft" | "pending_review" | "published" | "archived";

export interface Profile {
  id: string;
  full_name: string;
  preferred_language: "en" | "kn" | "hi";
  age_group: AgeGroup | null;
  role: Role;
}
