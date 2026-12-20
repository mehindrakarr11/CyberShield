import "server-only";
import { notFound } from "next/navigation";
import { hasLocale } from "./config";
import { getDictionary } from "./dictionaries";

/** Use at the top of every page: checks the language in the address and loads its texts. */
export async function loadLocale(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return { locale, dict: await getDictionary(locale) };
}
