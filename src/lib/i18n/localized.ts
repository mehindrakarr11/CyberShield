import { defaultLocale, type Locale } from "./config";

/**
 * Translatable database columns are stored as JSON, e.g.
 *   { "en": "Never share your OTP", "kn": "...", "hi": "..." }
 * Only "en" is guaranteed to exist (the database enforces it).
 */
export type TranslatedText = Partial<Record<Locale, string>>;

export interface LocalizedResult {
  text: string;
  /** true when the wanted language was missing and English is shown instead */
  isFallback: boolean;
}

function isTranslatedText(value: unknown): value is TranslatedText {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Pick the text for one language, falling back to English (requirement FR-LANG-04).
 * Never throws: bad or missing data gives an empty string.
 */
export function localized(field: unknown, locale: Locale): LocalizedResult {
  if (!isTranslatedText(field)) return { text: "", isFallback: false };

  const wanted = field[locale]?.trim();
  if (wanted) return { text: wanted, isFallback: false };

  const english = field[defaultLocale]?.trim() ?? "";
  return { text: english, isFallback: locale !== defaultLocale && english !== "" };
}

/** Shortcut when you only need the text. */
export function t(field: unknown, locale: Locale): string {
  return localized(field, locale).text;
}

/** Which of the three languages are filled in? Used by the admin completeness indicator. */
export function translationStatus(field: unknown): Record<Locale, boolean> {
  const has = (l: Locale) => isTranslatedText(field) && !!field[l]?.trim();
  return { en: has("en"), kn: has("kn"), hi: has("hi") };
}
