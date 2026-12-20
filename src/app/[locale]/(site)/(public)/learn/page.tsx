import { pageTitle } from "@/components/layout/pageTitle";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { CategoryCard } from "@/components/learning/CategoryCard";
import { LessonCard } from "@/components/learning/LessonCard";
import { LessonSearchForm } from "@/components/learning/LessonSearchForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";
import { t } from "@/lib/i18n/localized";
import {
  filterLessons,
  groupByCategory,
  hasLessonFilters,
  parseLessonFilters,
} from "@/lib/learn/filter";
import { getCategories, getCompletedLessonIds, getPublishedLessons } from "@/lib/queries/content";
import { percentComplete } from "@/lib/scoring/progress";
import { getCurrentUser } from "@/lib/supabase/server";
import { BookOpen, SearchX } from "lucide-react";

export const generateMetadata = ({ params }: PageProps<"/[locale]/learn">) =>
  pageTitle(params, (d) => d.learn.title);

export default async function LearnPage({ params, searchParams }: PageProps<"/[locale]/learn">) {
  const { locale, dict } = await loadLocale(params);
  const filters = parseLessonFilters(await searchParams);
  const searching = hasLessonFilters(filters);

  const { supabase, user } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;

  const [categories, lessons, completed] = await Promise.all([
    getCategories(supabase),
    getPublishedLessons(supabase),
    user ? getCompletedLessonIds(supabase, user.id) : Promise.resolve(new Set<string>()),
  ]);
  const byCategory = groupByCategory(lessons);
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  const results = searching
    ? filterLessons(lessons, filters, locale).filter((l) => categoryById.has(l.category_id))
    : [];

  return (
    <PageContainer className="py-10">
      <h1 className="mb-2 text-3xl">{dict.learn.title}</h1>
      <p className="mb-6 text-lg text-muted">{dict.learn.intro}</p>

      <div className="mb-8">
        <LessonSearchForm locale={locale} dict={dict} filters={filters} active={searching} />
      </div>

      {searching ? (
        <section aria-labelledby="results-title">
          <h2 id="results-title" className="mb-4 text-2xl">
            {dict.learn.resultsTitle}
          </h2>
          {results.length === 0 ? (
            <EmptyState icon={SearchX} title={dict.learn.noResults} />
          ) : (
            <ul className="grid gap-5 md:grid-cols-2">
              {results.map((lesson) => {
                const category = categoryById.get(lesson.category_id)!;
                return (
                  <li key={lesson.id}>
                    <LessonCard
                      lesson={lesson}
                      href={`/${locale}/learn/${category.slug}/${lesson.slug}`}
                      locale={locale}
                      dict={dict}
                      completed={completed.has(lesson.id)}
                      topic={t(category.name, locale)}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : categories.length === 0 ? (
        <EmptyState icon={BookOpen} title={dict.learn.noCategories} />
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const inCategory = byCategory.get(category.id) ?? [];
            return (
              <li key={category.id}>
                <CategoryCard
                  category={category}
                  locale={locale}
                  dict={dict}
                  lessonCount={inCategory.length}
                  progressPercent={
                    user
                      ? percentComplete(
                          inCategory.filter((l) => completed.has(l.id)).length,
                          inCategory.length,
                        )
                      : undefined
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}
