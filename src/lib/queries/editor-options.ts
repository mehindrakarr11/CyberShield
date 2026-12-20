import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/localized";
import { getCategoryOptions, getLessonOptions } from "./admin";

/** The topic and lesson drop-downs of the editors, with names in the admin's language. */
export async function getEditorOptions(supabase: SupabaseClient, locale: Locale) {
  const [categories, lessons] = await Promise.all([
    getCategoryOptions(supabase),
    getLessonOptions(supabase),
  ]);
  return {
    categories: categories.map((c) => ({ value: c.id, label: t(c.name, locale) })),
    lessons: lessons.map((l) => ({
      value: l.id,
      label: t(l.title, locale),
      categoryId: l.category_id,
    })),
  };
}
