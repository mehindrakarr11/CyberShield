import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { PrintButton } from "@/components/learning/PrintButton";
import { LessonContent } from "@/components/learning/LessonContent";
import { MarkCompleteButton } from "@/components/learning/MarkCompleteButton";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { localized } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import { neighbours } from "@/lib/learn/filter";
import {
  getCategoryBySlug,
  getCompletedLessonIds,
  getLessonBySlug,
  getPublishedLessons,
  getRelatedToLesson,
} from "@/lib/queries/content";
import { getCurrentUser } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/learn/[category]/[lesson]">): Promise<Metadata> {
  const { locale, lesson: slug } = await params;
  const { supabase } = await getCurrentUser();
  const lesson = supabase ? await getLessonBySlug(supabase, slug).catch(() => null) : null;
  return lesson && (locale === "en" || locale === "kn" || locale === "hi")
    ? { title: localized(lesson.title, locale).text }
    : {};
}

export default async function LessonPage({
  params,
}: PageProps<"/[locale]/learn/[category]/[lesson]">) {
  const { locale, dict } = await loadLocale(params);
  const { category: categorySlug, lesson: lessonSlug } = await params;

  const { supabase, user } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;

  const [category, lesson] = await Promise.all([
    getCategoryBySlug(supabase, categorySlug),
    getLessonBySlug(supabase, lessonSlug),
  ]);
  // The lesson must exist AND belong to the topic in the address.
  if (!category || !lesson || lesson.category_id !== category.id) notFound();

  const [allLessons, completedIds, related] = await Promise.all([
    getPublishedLessons(supabase),
    user ? getCompletedLessonIds(supabase, user.id) : Promise.resolve(new Set<string>()),
    // scenarios and quizzes are only visible to logged-in users (database rule)
    user
      ? getRelatedToLesson(supabase, lesson.id)
      : Promise.resolve({ scenarios: [], quizzes: [] }),
  ]);
  const { previous, next } = neighbours(
    allLessons.filter((l) => l.category_id === category.id),
    lesson.id,
  );

  const title = localized(lesson.title, locale);

  const here = `/${locale}/learn/${category.slug}/${lesson.slug}`;
  const hasRelated = related.scenarios.length > 0 || related.quizzes.length > 0;

  return (
    <PageContainer className="py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs
          label={dict.nav.breadcrumb}
          items={[
            { label: dict.learn.title, href: `/${locale}/learn` },
            {
              label: localized(category.name, locale).text,
              href: `/${locale}/learn/${category.slug}`,
            },
            { label: title.text },
          ]}
        />

        <div className="mb-4 print:hidden">
          <PrintButton label={dict.lesson.print} />
        </div>

        <LessonContent
          lesson={{
            title: lesson.title,
            body: lesson.body,
            takeaways: lesson.key_takeaways,
            difficulty: lesson.difficulty,
            minutes: lesson.estimated_minutes,
            reviewedBy: lesson.reviewed_by,
            reviewedOn: lesson.reviewed_on,
          }}
          locale={locale}
          dict={dict}
        />

        <Card className="mb-8 print:hidden">
          {user ? (
            <MarkCompleteButton
              lessonId={lesson.id}
              completed={completedIds.has(lesson.id)}
              locale={locale}
              labels={{
                markComplete: dict.lesson.markComplete,
                markIncomplete: dict.lesson.markIncomplete,
                completedMsg: dict.lesson.completedMsg,
                saveError: dict.lesson.saveError,
                newBadgeTitle: dict.achievements.newBadgeTitle,
                newBadgeName: dict.achievements.newBadgeName,
                viewAchievements: dict.achievements.viewAchievements,
              }}
            />
          ) : (
            <div className="space-y-3">
              <p className="text-lg">{dict.lesson.loginToSave}</p>
              <ButtonLink href={`/${locale}/login?next=${encodeURIComponent(here)}`}>
                {dict.nav.login}
              </ButtonLink>
            </div>
          )}
        </Card>

        {hasRelated && (
          <section aria-labelledby="practise" className="mb-8 print:hidden">
            <h2 id="practise" className="mb-3 text-2xl">
              {dict.lesson.practiseTitle}
            </h2>
            <div className="flex flex-wrap gap-3">
              {related.scenarios.map((s) => (
                <ButtonLink
                  key={s.slug}
                  href={`/${locale}/scenarios/${s.slug}`}
                  variant="secondary"
                >
                  {dict.lesson.relatedScenario}: {localized(s.title, locale).text}
                </ButtonLink>
              ))}
              {related.quizzes.map((q) => (
                <ButtonLink key={q.slug} href={`/${locale}/quizzes/${q.slug}`} variant="secondary">
                  {dict.lesson.relatedQuiz}: {localized(q.title, locale).text}
                </ButtonLink>
              ))}
            </div>
          </section>
        )}

        <nav
          aria-label={dict.learn.title}
          className="flex flex-wrap justify-between gap-4 border-t border-line pt-6 print:hidden"
        >
          {previous ? (
            <Link
              href={`/${locale}/learn/${category.slug}/${previous.slug}`}
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-700 underline"
            >
              <ArrowLeft aria-hidden="true" className="h-5 w-5" />
              {dict.lesson.previous}: {localized(previous.title, locale).text}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/${locale}/learn/${category.slug}/${next.slug}`}
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-700 underline"
            >
              {dict.lesson.next}: {localized(next.title, locale).text}
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
          )}
        </nav>
      </div>
    </PageContainer>
  );
}
