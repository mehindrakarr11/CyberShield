import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { TranslatedText } from "@/lib/i18n/localized";
import type { BadgeRuleType } from "@/lib/scoring/badges";
import { getCategories, getPublishedLessons } from "./content";
import {
  getPublishedQuizzes,
  getPublishedScenarios,
  getQuizAttempts,
  getScenarioAttempts,
} from "./practice";

// Functions that gather a learner's own records. Row Level Security means a learner can
// only ever read their own rows here.

function check<T>(result: { data: T | null; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Could not load ${what}: ${result.error.message}`);
  return (result.data ?? ([] as unknown)) as T;
}

export interface Badge {
  id: string;
  code: string;
  name: TranslatedText;
  description: TranslatedText;
  icon: string | null;
  rule_type: BadgeRuleType;
  sort_order: number;
}

export interface LessonProgressRow {
  lesson_id: string;
  completed_at: string | null;
  last_viewed_at: string;
}

export async function getBadges(supabase: SupabaseClient): Promise<Badge[]> {
  return check(
    await supabase
      .from("badges")
      .select("id, code, name, description, icon, rule_type, sort_order")
      .eq("is_active", true)
      .order("sort_order"),
    "badges",
  );
}

/** badge id -> when it was earned */
export async function getEarnedBadges(
  supabase: SupabaseClient,
  userId: string,
): Promise<Map<string, string>> {
  const rows = check(
    await supabase.from("user_badges").select("badge_id, awarded_at").eq("user_id", userId),
    "your badges",
  ) as { badge_id: string; awarded_at: string }[];
  return new Map(rows.map((r) => [r.badge_id, r.awarded_at]));
}

/** Badges (by code) that this learner owns. Used to announce a badge on the quiz result page. */
export async function getOwnedBadgesByCode(
  supabase: SupabaseClient,
  userId: string,
  codes: string[],
): Promise<Pick<Badge, "code" | "name">[]> {
  const [badges, earned] = await Promise.all([
    getBadges(supabase),
    getEarnedBadges(supabase, userId),
  ]);
  return badges.filter((b) => codes.includes(b.code) && earned.has(b.id));
}

export async function getLessonProgressRows(
  supabase: SupabaseClient,
  userId: string,
): Promise<LessonProgressRow[]> {
  return check(
    await supabase
      .from("lesson_progress")
      .select("lesson_id, completed_at, last_viewed_at")
      .eq("user_id", userId),
    "your progress",
  );
}

/** Everything the dashboard and progress pages need, loaded in one go. */
export async function getLearnerSnapshot(supabase: SupabaseClient, userId: string) {
  const [
    categories,
    lessons,
    scenarios,
    quizzes,
    lessonProgress,
    scenarioAttempts,
    quizAttempts,
    badges,
    earned,
  ] = await Promise.all([
    getCategories(supabase),
    getPublishedLessons(supabase),
    getPublishedScenarios(supabase),
    getPublishedQuizzes(supabase),
    getLessonProgressRows(supabase, userId),
    getScenarioAttempts(supabase, userId),
    getQuizAttempts(supabase, userId),
    getBadges(supabase),
    getEarnedBadges(supabase, userId),
  ]);

  // Only count lessons/scenarios/quizzes whose topic is active and visible
  const categoryIds = new Set(categories.map((c) => c.id));
  return {
    categories,
    lessons: lessons.filter((l) => categoryIds.has(l.category_id)),
    scenarios: scenarios.filter((s) => categoryIds.has(s.category_id)),
    quizzes: quizzes.filter((q) => categoryIds.has(q.category_id)),
    lessonProgress,
    completedLessonIds: new Set(
      lessonProgress.filter((r) => r.completed_at).map((r) => r.lesson_id),
    ),
    scenarioAttempts,
    quizAttempts,
    badges,
    earned,
  };
}

export type LearnerSnapshot = Awaited<ReturnType<typeof getLearnerSnapshot>>;
