import { ActiveList } from "@/components/admin/ActiveList";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { t } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import { getAdminBadgeList, getCategoryOptions } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function AdminBadgesPage({ params }: PageProps<"/[locale]/admin/badges">) {
  const { locale, dict } = await loadLocale(params);
  const e = dict.adminEdit;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const [rows, categories] = await Promise.all([
    getAdminBadgeList(supabase),
    getCategoryOptions(supabase),
  ]);
  const topic = new Map(categories.map((c) => [c.id, t(c.name, locale)]));
  const ruleLabel = {
    lessons_completed: e.ruleLessons,
    scenarios_completed: e.ruleScenarios,
    quizzes_passed: e.ruleQuizzes,
    category_completed: e.ruleCategory,
    perfect_quiz: e.rulePerfect,
  };

  return (
    <ActiveList
      title={dict.admin.badges}
      intro={e.badgesIntro}
      newLabel={e.newBadge}
      basePath={`/${locale}/admin/badges`}
      detailLabel={e.colRule}
      rows={rows.map((b) => ({
        id: b.id,
        name: t(b.name, locale),
        detail: `${ruleLabel[b.rule_type]}: ${
          b.rule_type === "category_completed"
            ? (topic.get(b.category_id ?? "") ?? "-")
            : b.rule_value
        }`,
        order: b.sort_order,
        active: b.is_active,
      }))}
      dict={dict}
    />
  );
}
