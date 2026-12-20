import { Route } from "lucide-react";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { PracticeCard } from "@/components/practice/PracticeCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import { getCategories } from "@/lib/queries/content";
import { getPublishedScenarios, getScenarioAttempts } from "@/lib/queries/practice";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/scenarios">) =>
  pageTitle(params, (d) => d.scenario.title);

export default async function ScenariosPage({ params }: PageProps<"/[locale]/scenarios">) {
  const { locale, dict } = await loadLocale(params);
  const s = dict.scenario;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const [categories, scenarios, attempts] = await Promise.all([
    getCategories(supabase),
    getPublishedScenarios(supabase),
    getScenarioAttempts(supabase, user.id),
  ]);
  // attempts are newest first, so the first one found per scenario is the latest
  const latest = new Map<string, (typeof attempts)[number]>();
  for (const a of attempts) if (!latest.has(a.scenario_id)) latest.set(a.scenario_id, a);

  const groups = categories
    .map((category) => ({
      category,
      items: scenarios.filter((x) => x.category_id === category.id),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <PageContainer className="py-10">
      <h1 className="mb-2 text-3xl">{s.title}</h1>
      <p className="mb-8 text-lg text-muted">{s.intro}</p>

      {groups.length === 0 ? (
        <EmptyState icon={Route} title={s.empty} />
      ) : (
        <div className="space-y-10">
          {groups.map(({ category, items }) => (
            <section key={category.id} aria-labelledby={`cat-${category.slug}`}>
              <h2 id={`cat-${category.slug}`} className="mb-4 text-2xl">
                {t(category.name, locale)}
              </h2>
              <ul className="grid gap-5 md:grid-cols-2">
                {items.map((scenario) => {
                  const last = latest.get(scenario.id);
                  return (
                    <li key={scenario.id}>
                      <PracticeCard
                        href={`/${locale}/scenarios/${scenario.slug}`}
                        title={t(scenario.title, locale)}
                        text={t(scenario.intro, locale)}
                        facts={[
                          format(s.minutes, { minutes: scenario.estimated_minutes }),
                          dict.learn[scenario.difficulty],
                        ]}
                        doneLabel={
                          last
                            ? format(s.lastResult, {
                                safe: last.safe_choices,
                                total: last.total_steps,
                              })
                            : undefined
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
