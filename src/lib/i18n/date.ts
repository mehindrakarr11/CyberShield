import type { Locale } from "./config";

const tags: Record<Locale, string> = { en: "en-IN", kn: "kn-IN", hi: "hi-IN" };

/** "2027-01-12" -> "12 January 2027" / "12 ಜನವರಿ 2027" / "12 जनवरी 2027". */
export function formatDate(date: string, locale: Locale): string {
  const d = new Date(date.length === 10 ? `${date}T00:00:00` : date);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat(tags[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}
