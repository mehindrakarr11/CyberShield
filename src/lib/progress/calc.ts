import type { TranslatedText } from "@/lib/i18n/localized";
import { percentComplete } from "@/lib/scoring/progress";
import type { LearnerStats } from "@/lib/scoring/badges";

// All dashboard / progress numbers are CALCULATED from the learner's records every time
// (nothing is stored), so they can never get out of step with the real data.
// These are plain functions with no database access, so they are easy to test.

export interface Item {
  id: string;
  category_id: string;
}
export interface OrderedLesson extends Item {
  slug: string;
  title: TranslatedText;
}
export interface Count {
  done: number;
  total: number;
  percent: number;
}
const count = (done: number, total: number): Count => ({
  done,
  total,
  percent: percentComplete(done, total),
});

export interface ProgressInput {
  /** published lessons, scenarios and quizzes */
  lessons: Item[];
  scenarios: Item[];
  quizzes: Item[];
  completedLessonIds: ReadonlySet<string>;
  scenarioAttempts: { scenario_id: string }[];
  quizAttempts: { quiz_id: string; passed: boolean; percentage: number }[];
}

const idsOf = (
  rows: { scenario_id: string }[] | { quiz_id: string }[],
  key: "scenario_id" | "quiz_id",
) => new Set((rows as Record<string, string>[]).map((r) => r[key]));

/** Overall and per-category completion of lessons, scenarios and quizzes. */
export function summarizeProgress(input: ProgressInput, categoryIds: string[]) {
  const finishedScenarios = idsOf(input.scenarioAttempts, "scenario_id");
  const passedQuizzes = idsOf(
    input.quizAttempts.filter((a) => a.passed),
    "quiz_id",
  );

  const doneLessons = input.lessons.filter((l) => input.completedLessonIds.has(l.id));
  const doneScenarios = input.scenarios.filter((s) => finishedScenarios.has(s.id));
  const donePassed = input.quizzes.filter((q) => passedQuizzes.has(q.id));

  const inCategory = (items: Item[], id: string) =>
    items.filter((i) => i.category_id === id).length;

  return {
    lessons: count(doneLessons.length, input.lessons.length),
    scenarios: count(doneScenarios.length, input.scenarios.length),
    quizzes: count(donePassed.length, input.quizzes.length),
    categories: categoryIds.map((categoryId) => ({
      categoryId,
      lessons: count(inCategory(doneLessons, categoryId), inCategory(input.lessons, categoryId)),
      scenarios: count(
        inCategory(doneScenarios, categoryId),
        inCategory(input.scenarios, categoryId),
      ),
      quizzes: count(inCategory(donePassed, categoryId), inCategory(input.quizzes, categoryId)),
    })),
  };
}

/**
 * The numbers the badge rules need. Badges are never taken away, so scenarios and quizzes
 * count even if they were archived later; lessons count only while they are published.
 */
export function buildLearnerStats(input: ProgressInput): LearnerStats {
  const categories: LearnerStats["categories"] = {};
  for (const lesson of input.lessons) {
    const entry = (categories[lesson.category_id] ??= { completed: 0, total: 0 });
    entry.total++;
    if (input.completedLessonIds.has(lesson.id)) entry.completed++;
  }
  return {
    completedLessons: input.lessons.filter((l) => input.completedLessonIds.has(l.id)).length,
    completedScenarios: idsOf(input.scenarioAttempts, "scenario_id").size,
    passedQuizzes: idsOf(
      input.quizAttempts.filter((a) => a.passed),
      "quiz_id",
    ).size,
    perfectQuizzes: input.quizAttempts.filter((a) => a.percentage === 100).length,
    categories,
  };
}

/**
 * "Continue learning": the first lesson not yet completed, following the order of the topics
 * and then the order of lessons inside each topic. null = every lesson is finished (or none exist).
 */
export function nextLesson<L extends Item>(
  orderedCategoryIds: string[],
  lessons: L[],
  completedLessonIds: ReadonlySet<string>,
): L | null {
  const rank = new Map(orderedCategoryIds.map((id, i) => [id, i]));
  const candidates = lessons
    .map((lesson, position) => ({ lesson, position }))
    .filter(({ lesson }) => !completedLessonIds.has(lesson.id) && rank.has(lesson.category_id))
    .sort(
      (a, b) =>
        rank.get(a.lesson.category_id)! - rank.get(b.lesson.category_id)! ||
        a.position - b.position,
    );
  return candidates[0]?.lesson ?? null;
}

export interface Activity {
  kind: "lesson" | "scenario" | "quiz";
  /** ISO date-time */
  at: string;
  title: TranslatedText;
  /** page address without the language prefix, e.g. "/learn/otp/never-share" */
  path: string;
  /** quizzes only */
  percent?: number;
}

/** Newest first, cut to `limit`. */
export function recentActivity(
  input: {
    categories: { id: string; slug: string }[];
    lessons: OrderedLesson[];
    lessonCompletions: { lesson_id: string; completed_at: string | null }[];
    scenarios: { id: string; slug: string; title: TranslatedText }[];
    scenarioAttempts: { scenario_id: string; completed_at: string }[];
    quizzes: { id: string; slug: string; title: TranslatedText }[];
    quizAttempts: { id: string; quiz_id: string; percentage: number; submitted_at: string }[];
  },
  limit = 5,
): Activity[] {
  const categorySlug = new Map(input.categories.map((c) => [c.id, c.slug]));
  const lessonById = new Map(input.lessons.map((l) => [l.id, l]));
  const scenarioById = new Map(input.scenarios.map((s) => [s.id, s]));
  const quizById = new Map(input.quizzes.map((q) => [q.id, q]));
  const items: Activity[] = [];

  for (const row of input.lessonCompletions) {
    const lesson = lessonById.get(row.lesson_id);
    const slug = lesson && categorySlug.get(lesson.category_id);
    if (lesson && slug && row.completed_at) {
      items.push({
        kind: "lesson",
        at: row.completed_at,
        title: lesson.title,
        path: `/learn/${slug}/${lesson.slug}`,
      });
    }
  }
  for (const a of input.scenarioAttempts) {
    const s = scenarioById.get(a.scenario_id);
    if (s)
      items.push({
        kind: "scenario",
        at: a.completed_at,
        title: s.title,
        path: `/scenarios/${s.slug}`,
      });
  }
  for (const a of input.quizAttempts) {
    const q = quizById.get(a.quiz_id);
    if (q) {
      items.push({
        kind: "quiz",
        at: a.submitted_at,
        title: q.title,
        path: `/quizzes/${q.slug}/result/${a.id}`,
        percent: a.percentage,
      });
    }
  }
  return items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, limit);
}

/** Quiz scores in the order they were taken, for the line chart. */
export function scoreSeries(attempts: { percentage: number; submitted_at: string }[]) {
  return [...attempts]
    .sort((a, b) => Date.parse(a.submitted_at) - Date.parse(b.submitted_at))
    .map((a, i) => ({ attempt: i + 1, date: a.submitted_at, percent: a.percentage }));
}
