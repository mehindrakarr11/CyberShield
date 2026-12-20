import { ListChecks } from "lucide-react";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { PracticeCard } from "@/components/practice/PracticeCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import { getCategories } from "@/lib/queries/content";
import { getPublishedQuizzes, getQuizAttempts } from "@/lib/queries/practice";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/quizzes">) =>
  pageTitle(params, (d) => d.quiz.title);

export default async function QuizzesPage({ params }: PageProps<"/[locale]/quizzes">) {
  const { locale, dict } = await loadLocale(params);
  const q = dict.quiz;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const [categories, quizzes, attempts] = await Promise.all([
    getCategories(supabase),
    getPublishedQuizzes(supabase),
    getQuizAttempts(supabase, user.id),
  ]);
  const best = new Map<string, { percentage: number; passed: boolean }>();
  for (const a of attempts) {
    const current = best.get(a.quiz_id);
    best.set(a.quiz_id, {
      percentage: Math.max(current?.percentage ?? 0, a.percentage),
      passed: (current?.passed ?? false) || a.passed,
    });
  }

  const groups = categories
    .map((category) => ({ category, items: quizzes.filter((x) => x.category_id === category.id) }))
    .filter((g) => g.items.length > 0);

  return (
    <PageContainer className="py-10">
      <h1 className="mb-2 text-3xl">{q.title}</h1>
      <p className="mb-8 text-lg text-muted">{q.intro}</p>

      {groups.length === 0 ? (
        <EmptyState icon={ListChecks} title={q.empty} />
      ) : (
        <div className="space-y-10">
          {groups.map(({ category, items }) => (
            <section key={category.id} aria-labelledby={`cat-${category.slug}`}>
              <h2 id={`cat-${category.slug}`} className="mb-4 text-2xl">
                {t(category.name, locale)}
              </h2>
              <ul className="grid gap-5 md:grid-cols-2">
                {items.map((quiz) => {
                  const result = best.get(quiz.id);
                  return (
                    <li key={quiz.id}>
                      <PracticeCard
                        href={`/${locale}/quizzes/${quiz.slug}`}
                        title={t(quiz.title, locale)}
                        text={quiz.description ? t(quiz.description, locale) : ""}
                        facts={[
                          format(q.questionsCount, { count: quiz.question_count }),
                          format(q.passMark, { percent: quiz.pass_percentage }),
                          ...(result ? [format(q.bestScore, { percent: result.percentage })] : []),
                        ]}
                        doneLabel={result?.passed ? q.passedBadge : undefined}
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
