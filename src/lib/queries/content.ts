import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, Lesson, LessonSummary, RelatedItem, Resource } from "@/types/content";

// Functions that READ public learning content. They run as the current user, so the
// database's Row Level Security decides what comes back (visitors only get published items).
// Writing data lives in src/lib/actions/.

const LESSON_SUMMARY_COLUMNS =
  "id, category_id, slug, title, summary, difficulty, estimated_minutes, audience, sort_order";

function check<T>(
  result: { data: T | null; error: { message: string } | null },
  what: string,
): T | null {
  if (result.error) throw new Error(`Could not load ${what}: ${result.error.message}`);
  return result.data;
}

export async function getCategories(supabase: SupabaseClient): Promise<Category[]> {
  const result = await supabase
    .from("categories")
    .select("id, slug, name, description, icon, sort_order")
    .eq("is_active", true)
    .order("sort_order");
  return check(result, "topics") ?? [];
}

export async function getCategoryBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<Category | null> {
  const result = await supabase
    .from("categories")
    .select("id, slug, name, description, icon, sort_order")
    .eq("is_active", true)
    .eq("slug", slug)
    .maybeSingle();
  return check(result, "the topic");
}

/** Every published lesson, without the long body text. Small enough to filter in code. */
export async function getPublishedLessons(supabase: SupabaseClient): Promise<LessonSummary[]> {
  const result = await supabase
    .from("lessons")
    .select(LESSON_SUMMARY_COLUMNS)
    .eq("status", "published")
    .order("sort_order");
  return check(result, "lessons") ?? [];
}

export async function getLessonBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<Lesson | null> {
  const result = await supabase
    .from("lessons")
    .select(`${LESSON_SUMMARY_COLUMNS}, body, key_takeaways, reviewed_by, reviewed_on`)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  return check(result, "the lesson");
}

/** Ids of the lessons this learner has completed. */
export async function getCompletedLessonIds(
  supabase: SupabaseClient,
  userId: string,
): Promise<Set<string>> {
  const result = await supabase
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .not("completed_at", "is", null);
  const rows = check(result, "your progress") ?? [];
  return new Set(rows.map((r: { lesson_id: string }) => r.lesson_id));
}

/** Published scenarios and quizzes that point at this lesson (visible to logged-in users only). */
export async function getRelatedToLesson(
  supabase: SupabaseClient,
  lessonId: string,
): Promise<{ scenarios: RelatedItem[]; quizzes: RelatedItem[] }> {
  const [scenarios, quizzes] = await Promise.all([
    supabase
      .from("scenarios")
      .select("slug, title")
      .eq("lesson_id", lessonId)
      .eq("status", "published"),
    supabase
      .from("quizzes")
      .select("slug, title")
      .eq("lesson_id", lessonId)
      .eq("status", "published"),
  ]);
  return {
    scenarios: check(scenarios, "related scenarios") ?? [],
    quizzes: check(quizzes, "related quizzes") ?? [],
  };
}

export async function getPublishedResources(supabase: SupabaseClient): Promise<Resource[]> {
  const result = await supabase
    .from("resources")
    .select(
      "id, type, name, description, phone, website_url, is_featured, last_verified_on, sort_order",
    )
    .eq("status", "published")
    .order("sort_order");
  return check(result, "resources") ?? [];
}
