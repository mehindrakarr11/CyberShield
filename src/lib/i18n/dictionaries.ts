import "server-only";
import type { Locale } from "./config";
import en from "../../../messages/en.json";

// All interface text lives in messages/<language>.json (requirement NFR-I18N-01).
// English defines the shape; TypeScript then checks Kannada and Hindi match it.
export type Dictionary = typeof en;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: async () => en,
  kn: () => import("../../../messages/kn.json").then((m) => m.default),
  hi: () => import("../../../messages/hi.json").then((m) => m.default),
};

export const getDictionary = (locale: Locale): Promise<Dictionary> => dictionaries[locale]();
