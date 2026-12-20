import type { Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/localized";
import type { Audience, Difficulty, LessonSummary, Resource, ResourceType } from "@/types/content";

// Search and filters are plain functions, so they are easy to test. The data set is small
// (dozens of lessons), so filtering in code is simpler than writing SQL for three scripts.

export interface LessonFilters {
  q?: string;
  audience?: Audience;
  difficulty?: Difficulty;
}

const audiences: Audience[] = ["student", "senior", "general"];
const difficulties: Difficulty[] = ["beginner", "intermediate"];
const resourceTypes: ResourceType[] = ["helpline", "official_portal", "guide", "organisation"];

/** Read ?q=&audience=&difficulty= from the address, ignoring anything unexpected. */
export function parseLessonFilters(
  params: Record<string, string | string[] | undefined>,
): LessonFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const q = one(params.q)?.trim().slice(0, 100);
  const audience = one(params.audience) as Audience;
  const difficulty = one(params.difficulty) as Difficulty;
  return {
    q: q || undefined,
    audience: audiences.includes(audience) ? audience : undefined,
    difficulty: difficulties.includes(difficulty) ? difficulty : undefined,
  };
}

export function hasLessonFilters(f: LessonFilters): boolean {
  return !!(f.q || f.audience || f.difficulty);
}

/** Lower-case and trim, so "OTP " matches "otp". (Kannada and Hindi have no letter case.) */
function normalise(text: string): string {
  return text.toLocaleLowerCase().trim();
}

/** Does the search word appear in the text, in the visitor's language or in English? */
function matches(query: string, ...fields: unknown[]): boolean {
  const needle = normalise(query);
  return fields.some((f) => normalise(String(f)).includes(needle));
}

export function filterLessons(
  lessons: LessonSummary[],
  filters: LessonFilters,
  locale: Locale,
): LessonSummary[] {
  return lessons.filter((lesson) => {
    if (filters.difficulty && lesson.difficulty !== filters.difficulty) return false;
    // "general" lessons are for everyone, so they always match an audience filter
    if (
      filters.audience &&
      !lesson.audience.includes(filters.audience) &&
      !lesson.audience.includes("general")
    ) {
      return false;
    }
    if (filters.q) {
      return matches(
        filters.q,
        t(lesson.title, locale),
        t(lesson.summary, locale),
        t(lesson.title, "en"),
        t(lesson.summary, "en"),
      );
    }
    return true;
  });
}

export interface ResourceFilters {
  q?: string;
  type?: ResourceType;
}

export function parseResourceFilters(
  params: Record<string, string | string[] | undefined>,
): ResourceFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const q = one(params.q)?.trim().slice(0, 100);
  const type = one(params.type) as ResourceType;
  return { q: q || undefined, type: resourceTypes.includes(type) ? type : undefined };
}

export function filterResources(
  resources: Resource[],
  filters: ResourceFilters,
  locale: Locale,
): Resource[] {
  return resources.filter((r) => {
    if (filters.type && r.type !== filters.type) return false;
    if (filters.q) {
      return matches(
        filters.q,
        t(r.name, locale),
        t(r.description, locale),
        t(r.name, "en"),
        t(r.description, "en"),
      );
    }
    return true;
  });
}

/** Group lessons by their category id, keeping the original order. */
export function groupByCategory(lessons: LessonSummary[]): Map<string, LessonSummary[]> {
  const map = new Map<string, LessonSummary[]>();
  for (const l of lessons) map.set(l.category_id, [...(map.get(l.category_id) ?? []), l]);
  return map;
}

/** Previous and next lesson within the same list (null at either end). */
export function neighbours(lessons: LessonSummary[], currentId: string) {
  const i = lessons.findIndex((l) => l.id === currentId);
  return {
    previous: i > 0 ? lessons[i - 1] : null,
    next: i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : null,
  };
}
