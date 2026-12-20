// The three languages supported by CyberShield (requirement FR-LANG-01).
export const locales = ["en", "kn", "hi"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

// Each language is always shown in its own script so people can find it.
export const localeNames: Record<Locale, string> = {
  en: "English",
  kn: "ಕನ್ನಡ",
  hi: "हिन्दी",
};

export const LOCALE_COOKIE = "NEXT_LOCALE";

export function hasLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Split "/kn/learn/abc" into { locale: "kn", rest: "/learn/abc" }. */
export function splitLocale(pathname: string): { locale: Locale | null; rest: string } {
  const [, first = "", ...others] = pathname.split("/");
  if (hasLocale(first)) {
    return { locale: first, rest: "/" + others.join("/") };
  }
  return { locale: null, rest: pathname };
}

/** Same page, different language: "/kn/learn" + "hi" -> "/hi/learn". */
export function switchLocalePath(pathname: string, target: Locale): string {
  const { rest } = splitLocale(pathname);
  return `/${target}${rest === "/" ? "" : rest}`;
}
