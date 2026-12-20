import { missingByLanguage, type FieldRef } from "@/lib/admin/completeness";
import type { Language } from "@/lib/admin/types";
import type { TranslatedText } from "@/lib/i18n/localized";

// "Is the content ready to launch?" (Phase 7 exit criteria in DEVELOPMENT_ROADMAP.md).
// Plain functions with no database access, so they are easy to test.

export type ContentKind = "categories" | "lessons" | "scenarios" | "quizzes" | "resources";

/** Minimum number of PUBLISHED items of each kind, from the Phase 7 plan. */
export const contentTargets: Record<ContentKind, number> = {
  categories: 6,
  lessons: 12,
  scenarios: 6,
  quizzes: 6,
  resources: 8,
};

/** Share (in %) of published items that must be fully written in every language. */
export const translationTarget = 80;

export interface ReadinessItem {
  kind: ContentKind;
  id: string;
  title: TranslatedText;
  /** every translatable field of the item (the same list the editor's language tabs use) */
  fields: FieldRef[];
  /** reviewer name AND date present (topics have no reviewer, so they pass `true`) */
  hasReviewer: boolean;
}

export interface Readiness {
  counts: Record<ContentKind, { published: number; target: number; met: boolean }>;
  coverage: Record<Language, { complete: number; total: number; percent: number; met: boolean }>;
  /** published items without reviewer name and date */
  missingReviewer: ReadinessItem[];
  /** published items that still need text in Kannada and/or Hindi */
  todo: { item: ReadinessItem; missing: Language[] }[];
}

const languages: Language[] = ["en", "kn", "hi"];

/** `items` must contain PUBLISHED items only (active topics, published lessons, ...). */
export function calcReadiness(items: ReadinessItem[]): Readiness {
  const counts = {} as Readiness["counts"];
  for (const kind of Object.keys(contentTargets) as ContentKind[]) {
    const published = items.filter((i) => i.kind === kind).length;
    counts[kind] = {
      published,
      target: contentTargets[kind],
      met: published >= contentTargets[kind],
    };
  }

  const gaps = items.map((item) => {
    const missing = missingByLanguage(item.fields);
    return { item, missing: languages.filter((l) => missing[l] > 0) };
  });

  const coverage = {} as Readiness["coverage"];
  for (const lang of languages) {
    const total = items.length;
    const complete = gaps.filter((g) => !g.missing.includes(lang)).length;
    const percent = total === 0 ? 0 : Math.round((complete / total) * 100);
    coverage[lang] = { complete, total, percent, met: total > 0 && percent >= translationTarget };
  }

  return {
    counts,
    coverage,
    missingReviewer: items.filter((i) => !i.hasReviewer),
    todo: gaps.filter((g) => g.missing.length > 0),
  };
}
