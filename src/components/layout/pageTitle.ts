import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary, type Dictionary } from "@/lib/i18n/dictionaries";

/** Build a page title in the visitor's language: pageTitle(params, (d) => d.learn.title). */
export async function pageTitle(
  params: Promise<{ locale: string }>,
  pick: (dict: Dictionary) => string,
): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { title: pick(await getDictionary(locale)) };
}
