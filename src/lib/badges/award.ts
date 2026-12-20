import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildLearnerStats } from "@/lib/progress/calc";
import { newlyEarnedBadges, type BadgeRule, type BadgeRuleType } from "@/lib/scoring/badges";
import type { TranslatedText } from "@/lib/i18n/localized";

export interface AwardedBadge {
  code: string;
  name: TranslatedText;
}

/**
 * Check the badge rules for one learner and save any badge they have just earned.
 * Call it after lesson / scenario / quiz progress is saved.
 *
 * "Exactly once": user_badges has UNIQUE (user_id, badge_id) and we insert with
 * ON CONFLICT DO NOTHING, so even two simultaneous calls cannot create a duplicate, and
 * only the rows that were really inserted are returned (so the "new badge" message shows once).
 *
 * Awarding must never break the learner's own action, so any problem returns an empty list.
 */
export async function awardBadges(
  supabase: SupabaseClient,
  userId: string,
): Promise<AwardedBadge[]> {
  try {
    const [badges, earned, lessons, done, scenarioAttempts, quizAttempts] = await Promise.all([
      supabase
        .from("badges")
        .select("id, code, name, rule_type, rule_value, category_id")
        .eq("is_active", true),
      supabase.from("user_badges").select("badge_id").eq("user_id", userId),
      supabase.from("lessons").select("id, category_id").eq("status", "published"),
      supabase
        .from("lesson_progress")
        .select("lesson_id")
        .eq("user_id", userId)
        .not("completed_at", "is", null),
      supabase.from("scenario_attempts").select("scenario_id").eq("user_id", userId),
      supabase.from("quiz_attempts").select("quiz_id, passed, percentage").eq("user_id", userId),
    ]);
    for (const r of [badges, earned, lessons, done, scenarioAttempts, quizAttempts]) {
      if (r.error) return [];
    }

    const rules: BadgeRule[] = (badges.data ?? []).map(
      (b: {
        id: string;
        rule_type: BadgeRuleType;
        rule_value: number;
        category_id: string | null;
      }) => ({
        id: b.id,
        ruleType: b.rule_type,
        ruleValue: b.rule_value,
        categoryId: b.category_id,
      }),
    );
    const stats = buildLearnerStats({
      lessons: lessons.data ?? [],
      scenarios: [],
      quizzes: [],
      completedLessonIds: new Set((done.data ?? []).map((r: { lesson_id: string }) => r.lesson_id)),
      scenarioAttempts: scenarioAttempts.data ?? [],
      quizAttempts: quizAttempts.data ?? [],
    });
    const alreadyEarned = new Set((earned.data ?? []).map((r: { badge_id: string }) => r.badge_id));

    const toAward = newlyEarnedBadges(rules, stats, alreadyEarned);
    if (toAward.length === 0) return [];

    const inserted = await supabase
      .from("user_badges")
      .upsert(
        toAward.map((badge_id) => ({ user_id: userId, badge_id })),
        { onConflict: "user_id,badge_id", ignoreDuplicates: true },
      )
      .select("badge_id");
    if (inserted.error) return [];

    const insertedIds = new Set((inserted.data ?? []).map((r: { badge_id: string }) => r.badge_id));
    return (badges.data ?? [])
      .filter((b: { id: string }) => insertedIds.has(b.id))
      .map((b: { code: string; name: TranslatedText }) => ({ code: b.code, name: b.name }));
  } catch {
    return [];
  }
}
