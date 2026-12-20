import "server-only";
import { parseAnalytics } from "@/lib/analytics/parse";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  toText3,
  type Audience,
  type BadgeDraft,
  type CategoryDraft,
  type ContentStatus,
  type LessonDraft,
  type QuizDraft,
  type ResourceDraft,
  type ResourceType,
  type RuleType,
  type ScenarioDraft,
} from "@/lib/admin/types";
import type { TranslatedText } from "@/lib/i18n/localized";
import type { Channel, Difficulty } from "@/types/content";

// Admin-only reads. The admin's database rights let them see drafts and archived items too.

function check<T>(result: { data: T | null; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Could not load ${what}: ${result.error.message}`);
  return (result.data ?? ([] as unknown)) as T;
}

export interface AdminListRow {
  id: string;
  slug: string;
  title: TranslatedText;
  status: ContentStatus;
  category_id: string;
  updated_at: string;
  /** number of questions (quizzes) or steps (scenarios); lessons and resources have none */
  count?: number;
  /** text for the "topic" column when it is not a topic (for example a resource type) */
  group?: string;
}

export async function getAdminQuizList(supabase: SupabaseClient): Promise<AdminListRow[]> {
  const rows = check(
    await supabase
      .from("quizzes")
      .select("id, slug, title, status, category_id, updated_at, quiz_questions(count)")
      .order("updated_at", { ascending: false }),
    "quizzes",
  ) as unknown as (Omit<AdminListRow, "count"> & { quiz_questions: { count: number }[] })[];
  return rows.map(({ quiz_questions, ...r }) => ({ ...r, count: quiz_questions[0]?.count ?? 0 }));
}

export async function getAdminScenarioList(supabase: SupabaseClient): Promise<AdminListRow[]> {
  const rows = check(
    await supabase
      .from("scenarios")
      .select("id, slug, title, status, category_id, updated_at, scenario_steps(count)")
      .order("updated_at", { ascending: false }),
    "scenarios",
  ) as unknown as (Omit<AdminListRow, "count"> & { scenario_steps: { count: number }[] })[];
  return rows.map(({ scenario_steps, ...r }) => ({ ...r, count: scenario_steps[0]?.count ?? 0 }));
}

export interface CategoryOption {
  id: string;
  name: TranslatedText;
}
export interface LessonOption {
  id: string;
  category_id: string;
  title: TranslatedText;
}

export async function getCategoryOptions(supabase: SupabaseClient): Promise<CategoryOption[]> {
  return check(
    await supabase.from("categories").select("id, name").order("sort_order"),
    "topics",
  ) as CategoryOption[];
}

export async function getLessonOptions(supabase: SupabaseClient): Promise<LessonOption[]> {
  return check(
    await supabase.from("lessons").select("id, category_id, title").order("sort_order"),
    "lessons",
  ) as LessonOption[];
}

const bySort = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

export async function getQuizDraft(
  supabase: SupabaseClient,
  id: string,
): Promise<QuizDraft | null> {
  const result = await supabase
    .from("quizzes")
    .select(
      `id, category_id, lesson_id, slug, title, description, pass_percentage, status, reviewed_by, reviewed_on,
       quiz_questions ( id, question_text, explanation, sort_order,
         quiz_options ( id, option_text, is_correct, sort_order ) )`,
    )
    .eq("id", id)
    .maybeSingle();
  if (result.error) throw new Error(`Could not load the quiz: ${result.error.message}`);
  const q = result.data as unknown as {
    id: string;
    category_id: string;
    lesson_id: string | null;
    slug: string;
    title: unknown;
    description: unknown;
    pass_percentage: number;
    status: ContentStatus;
    reviewed_by: string | null;
    reviewed_on: string | null;
    quiz_questions: {
      id: string;
      question_text: unknown;
      explanation: unknown;
      sort_order: number;
      quiz_options: { id: string; option_text: unknown; is_correct: boolean; sort_order: number }[];
    }[];
  } | null;
  if (!q) return null;
  return {
    id: q.id,
    categoryId: q.category_id,
    lessonId: q.lesson_id ?? "",
    slug: q.slug,
    title: toText3(q.title),
    description: toText3(q.description),
    passPercentage: q.pass_percentage,
    status: q.status,
    reviewedBy: q.reviewed_by ?? "",
    reviewedOn: q.reviewed_on ?? "",
    questions: [...q.quiz_questions].sort(bySort).map((qq) => ({
      id: qq.id,
      text: toText3(qq.question_text),
      explanation: toText3(qq.explanation),
      options: [...qq.quiz_options].sort(bySort).map((o) => ({
        id: o.id,
        text: toText3(o.option_text),
        correct: o.is_correct,
      })),
    })),
  };
}

export async function getScenarioDraft(
  supabase: SupabaseClient,
  id: string,
): Promise<ScenarioDraft | null> {
  const result = await supabase
    .from("scenarios")
    .select(
      `id, category_id, lesson_id, slug, title, intro, difficulty, estimated_minutes, status, reviewed_by, reviewed_on,
       scenario_steps ( id, step_number, channel, sender_label, situation,
         scenario_choices ( id, choice_text, feedback, is_safe, sort_order ) )`,
    )
    .eq("id", id)
    .maybeSingle();
  if (result.error) throw new Error(`Could not load the scenario: ${result.error.message}`);
  const s = result.data as unknown as {
    id: string;
    category_id: string;
    lesson_id: string | null;
    slug: string;
    title: unknown;
    intro: unknown;
    difficulty: Difficulty;
    estimated_minutes: number;
    status: ContentStatus;
    reviewed_by: string | null;
    reviewed_on: string | null;
    scenario_steps: {
      id: string;
      step_number: number;
      channel: Channel;
      sender_label: unknown;
      situation: unknown;
      scenario_choices: {
        id: string;
        choice_text: unknown;
        feedback: unknown;
        is_safe: boolean;
        sort_order: number;
      }[];
    }[];
  } | null;
  if (!s) return null;
  return {
    id: s.id,
    categoryId: s.category_id,
    lessonId: s.lesson_id ?? "",
    slug: s.slug,
    title: toText3(s.title),
    intro: toText3(s.intro),
    difficulty: s.difficulty,
    minutes: s.estimated_minutes,
    status: s.status,
    reviewedBy: s.reviewed_by ?? "",
    reviewedOn: s.reviewed_on ?? "",
    steps: [...s.scenario_steps]
      .sort((a, b) => a.step_number - b.step_number)
      .map((st) => ({
        id: st.id,
        channel: st.channel,
        sender: toText3(st.sender_label),
        situation: toText3(st.situation),
        choices: [...st.scenario_choices].sort(bySort).map((c) => ({
          id: c.id,
          text: toText3(c.choice_text),
          feedback: toText3(c.feedback),
          safe: c.is_safe,
        })),
      })),
  };
}

// ---- lessons, resources, topics and badges ----

export async function getAdminLessonList(supabase: SupabaseClient): Promise<AdminListRow[]> {
  return check(
    await supabase
      .from("lessons")
      .select("id, slug, title, status, category_id, updated_at")
      .order("updated_at", { ascending: false }),
    "lessons",
  ) as AdminListRow[];
}

export async function getAdminResourceList(
  supabase: SupabaseClient,
): Promise<(AdminListRow & { type: ResourceType })[]> {
  const rows = check(
    await supabase
      .from("resources")
      .select("id, name, type, status, updated_at")
      .order("updated_at", { ascending: false }),
    "resources",
  ) as unknown as {
    id: string;
    name: TranslatedText;
    type: ResourceType;
    status: ContentStatus;
    updated_at: string;
  }[];
  return rows.map(({ name, ...r }) => ({ ...r, slug: "", title: name, category_id: "" }));
}

export interface TopicRow {
  id: string;
  slug: string;
  name: TranslatedText;
  sort_order: number;
  is_active: boolean;
}

export async function getAdminCategoryList(supabase: SupabaseClient): Promise<TopicRow[]> {
  return check(
    await supabase
      .from("categories")
      .select("id, slug, name, sort_order, is_active")
      .order("sort_order"),
    "topics",
  ) as TopicRow[];
}

export interface BadgeRow {
  id: string;
  code: string;
  name: TranslatedText;
  rule_type: RuleType;
  rule_value: number;
  category_id: string | null;
  sort_order: number;
  is_active: boolean;
}

export async function getAdminBadgeList(supabase: SupabaseClient): Promise<BadgeRow[]> {
  return check(
    await supabase
      .from("badges")
      .select("id, code, name, rule_type, rule_value, category_id, sort_order, is_active")
      .order("sort_order"),
    "badges",
  ) as BadgeRow[];
}

async function one<T>(
  promise: PromiseLike<{ data: unknown; error: { message: string } | null }>,
  what: string,
): Promise<T | null> {
  const result = await promise;
  if (result.error) throw new Error(`Could not load the ${what}: ${result.error.message}`);
  return (result.data as T | null) ?? null;
}

export async function getCategoryDraft(
  supabase: SupabaseClient,
  id: string,
): Promise<CategoryDraft | null> {
  const c = await one<{
    id: string;
    slug: string;
    name: unknown;
    description: unknown;
    icon: string | null;
    sort_order: number;
    is_active: boolean;
  }>(
    supabase
      .from("categories")
      .select("id, slug, name, description, icon, sort_order, is_active")
      .eq("id", id)
      .maybeSingle(),
    "topic",
  );
  return (
    c && {
      id: c.id,
      slug: c.slug,
      name: toText3(c.name),
      description: toText3(c.description),
      icon: c.icon ?? "",
      sortOrder: c.sort_order,
      active: c.is_active,
    }
  );
}

export async function getLessonDraft(
  supabase: SupabaseClient,
  id: string,
): Promise<LessonDraft | null> {
  const l = await one<{
    id: string;
    category_id: string;
    slug: string;
    title: unknown;
    summary: unknown;
    body: unknown;
    key_takeaways: unknown;
    difficulty: "beginner" | "intermediate";
    estimated_minutes: number;
    audience: Audience[];
    sort_order: number;
    status: ContentStatus;
    reviewed_by: string | null;
    reviewed_on: string | null;
  }>(
    supabase
      .from("lessons")
      .select(
        "id, category_id, slug, title, summary, body, key_takeaways, difficulty, estimated_minutes, audience, sort_order, status, reviewed_by, reviewed_on",
      )
      .eq("id", id)
      .maybeSingle(),
    "lesson",
  );
  return (
    l && {
      id: l.id,
      categoryId: l.category_id,
      slug: l.slug,
      title: toText3(l.title),
      summary: toText3(l.summary),
      body: toText3(l.body),
      takeaways: toText3(l.key_takeaways),
      difficulty: l.difficulty,
      minutes: l.estimated_minutes,
      audience: l.audience,
      sortOrder: l.sort_order,
      status: l.status,
      reviewedBy: l.reviewed_by ?? "",
      reviewedOn: l.reviewed_on ?? "",
    }
  );
}

export async function getResourceDraft(
  supabase: SupabaseClient,
  id: string,
): Promise<ResourceDraft | null> {
  const r = await one<{
    id: string;
    type: ResourceType;
    name: unknown;
    description: unknown;
    phone: string | null;
    website_url: string | null;
    is_featured: boolean;
    last_verified_on: string;
    sort_order: number;
    status: ContentStatus;
    reviewed_by: string | null;
    reviewed_on: string | null;
  }>(
    supabase
      .from("resources")
      .select(
        "id, type, name, description, phone, website_url, is_featured, last_verified_on, sort_order, status, reviewed_by, reviewed_on",
      )
      .eq("id", id)
      .maybeSingle(),
    "resource",
  );
  return (
    r && {
      id: r.id,
      type: r.type,
      name: toText3(r.name),
      description: toText3(r.description),
      phone: r.phone ?? "",
      websiteUrl: r.website_url ?? "",
      featured: r.is_featured,
      verifiedOn: r.last_verified_on,
      sortOrder: r.sort_order,
      status: r.status,
      reviewedBy: r.reviewed_by ?? "",
      reviewedOn: r.reviewed_on ?? "",
    }
  );
}

export async function getBadgeDraft(
  supabase: SupabaseClient,
  id: string,
): Promise<BadgeDraft | null> {
  const b = await one<{
    id: string;
    code: string;
    name: unknown;
    description: unknown;
    icon: string | null;
    rule_type: RuleType;
    rule_value: number;
    category_id: string | null;
    sort_order: number;
    is_active: boolean;
  }>(
    supabase
      .from("badges")
      .select(
        "id, code, name, description, icon, rule_type, rule_value, category_id, sort_order, is_active",
      )
      .eq("id", id)
      .maybeSingle(),
    "badge",
  );
  return (
    b && {
      id: b.id,
      code: b.code,
      name: toText3(b.name),
      description: toText3(b.description),
      icon: b.icon ?? "",
      ruleType: b.rule_type,
      ruleValue: b.rule_value,
      categoryId: b.category_id ?? "",
      sortOrder: b.sort_order,
      active: b.is_active,
    }
  );
}

/** All numbers for the admin overview (see migration 006). Throws if the function is missing. */
export async function getAdminAnalytics(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("admin_analytics");
  if (error) throw new Error(`Could not load analytics: ${error.message}`);
  return parseAnalytics(data);
}
