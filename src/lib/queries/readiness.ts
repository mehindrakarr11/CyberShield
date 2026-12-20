import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { quizFields, scenarioFields } from "@/lib/admin/completeness";
import { toText3, type Text3 } from "@/lib/admin/types";
import type { TranslatedText } from "@/lib/i18n/localized";
import { calcReadiness, type ReadinessItem } from "@/lib/readiness/calc";
import { getQuizDraft, getScenarioDraft } from "./admin";

// Loads everything that is PUBLISHED and turns it into the shape calcReadiness() needs.
// Lessons, resources and topics come from one query each. Quizzes and scenarios are deep
// (questions, options, steps, choices), so each is loaded with the same function the
// editor uses: the report and the editor's "N missing" tabs always agree.

function check<T>(result: { data: T | null; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Could not load ${what}: ${result.error.message}`);
  return (result.data ?? ([] as unknown)) as T;
}

const named = (t: Text3): TranslatedText => ({
  en: t.en,
  ...(t.kn && { kn: t.kn }),
  ...(t.hi && { hi: t.hi }),
});

export async function getReadiness(supabase: SupabaseClient) {
  const [categories, lessons, resources, quizIds, scenarioIds] = await Promise.all([
    supabase.from("categories").select("id, name, description").eq("is_active", true),
    supabase
      .from("lessons")
      .select("id, title, summary, body, key_takeaways, reviewed_by, reviewed_on")
      .eq("status", "published"),
    supabase
      .from("resources")
      .select("id, name, description, reviewed_by, reviewed_on")
      .eq("status", "published"),
    supabase.from("quizzes").select("id").eq("status", "published"),
    supabase.from("scenarios").select("id").eq("status", "published"),
  ]);

  const items: ReadinessItem[] = [];

  for (const c of check(categories, "topics") as {
    id: string;
    name: unknown;
    description: unknown;
  }[]) {
    const name = toText3(c.name);
    items.push({
      kind: "categories",
      id: c.id,
      title: named(name),
      fields: [{ text: name }, { text: toText3(c.description) }],
      hasReviewer: true,
    });
  }

  for (const l of check(lessons, "lessons") as {
    id: string;
    title: unknown;
    summary: unknown;
    body: unknown;
    key_takeaways: unknown;
    reviewed_by: string | null;
    reviewed_on: string | null;
  }[]) {
    const title = toText3(l.title);
    items.push({
      kind: "lessons",
      id: l.id,
      title: named(title),
      fields: [
        { text: title },
        { text: toText3(l.summary) },
        { text: toText3(l.body) },
        { text: toText3(l.key_takeaways), optional: true },
      ],
      hasReviewer: !!l.reviewed_by?.trim() && !!l.reviewed_on,
    });
  }

  for (const r of check(resources, "resources") as {
    id: string;
    name: unknown;
    description: unknown;
    reviewed_by: string | null;
    reviewed_on: string | null;
  }[]) {
    const name = toText3(r.name);
    items.push({
      kind: "resources",
      id: r.id,
      title: named(name),
      fields: [{ text: name }, { text: toText3(r.description) }],
      hasReviewer: !!r.reviewed_by?.trim() && !!r.reviewed_on,
    });
  }

  const [quizzes, scenarios] = await Promise.all([
    Promise.all(
      (check(quizIds, "quizzes") as { id: string }[]).map((q) => getQuizDraft(supabase, q.id)),
    ),
    Promise.all(
      (check(scenarioIds, "scenarios") as { id: string }[]).map((s) =>
        getScenarioDraft(supabase, s.id),
      ),
    ),
  ]);
  for (const q of quizzes) {
    if (q)
      items.push({
        kind: "quizzes",
        id: q.id!,
        title: named(q.title),
        fields: quizFields(q),
        hasReviewer: !!q.reviewedBy.trim() && !!q.reviewedOn,
      });
  }
  for (const s of scenarios) {
    if (s)
      items.push({
        kind: "scenarios",
        id: s.id!,
        title: named(s.title),
        fields: scenarioFields(s),
        hasReviewer: !!s.reviewedBy.trim() && !!s.reviewedOn,
      });
  }

  return calcReadiness(items);
}
