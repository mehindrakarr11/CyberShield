import { BookOpen, ListChecks, Route, ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { CategoryCard } from "@/components/learning/CategoryCard";
import { loadLocale } from "@/lib/i18n/server";
import { groupByCategory } from "@/lib/learn/filter";
import { getCategories, getPublishedLessons } from "@/lib/queries/content";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function LandingPage({ params }: PageProps<"/[locale]">) {
  const { locale, dict } = await loadLocale(params);
  const h = dict.home;

  // Topics section. If the database is unreachable the home page must still work, so errors are ignored here.
  const { supabase } = await getCurrentUser();
  const [categories, lessons] = supabase
    ? await Promise.all([getCategories(supabase), getPublishedLessons(supabase)]).catch(() => [
        [],
        [],
      ])
    : [[], []];
  const lessonsByCategory = groupByCategory(lessons);

  const steps = [
    { icon: BookOpen, title: h.step1Title, text: h.step1Text },
    { icon: Route, title: h.step2Title, text: h.step2Text },
    { icon: ListChecks, title: h.step3Title, text: h.step3Text },
  ];

  return (
    <>
      <section className="bg-white">
        <PageContainer className="py-12 sm:py-16">
          <div className="max-w-3xl">
            <h1 className="mb-4 text-4xl sm:text-5xl">{h.heroTitle}</h1>
            <p className="mb-8 text-xl text-muted">{h.heroText}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={`/${locale}/learn`} size="lg">
                {h.startLearning}
              </ButtonLink>
              <ButtonLink href={`/${locale}/register`} variant="outline" size="lg">
                {h.createAccount}
              </ButtonLink>
            </div>
          </div>
        </PageContainer>
      </section>

      <section className="bg-navy-100">
        <PageContainer className="flex flex-wrap items-center gap-6 py-8">
          <ShieldAlert aria-hidden="true" className="h-12 w-12 shrink-0 text-teal-700" />
          <div className="min-w-0 flex-1">
            <h2 className="mb-1 text-2xl">{dict.detect.homeTitle}</h2>
            <p className="text-lg">{dict.detect.homeText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`/${locale}/detect/message`}>{dict.detect.dashMessage}</ButtonLink>
            <ButtonLink href={`/${locale}/detect/url`} variant="outline">
              {dict.detect.dashUrl}
            </ButtonLink>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="py-12">
        <h2 className="mb-6 text-3xl">{h.stepsTitle}</h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Card className="h-full">
                <Icon aria-hidden="true" className="mb-3 h-10 w-10 text-teal-700" />
                <CardTitle>
                  {i + 1}. {title}
                </CardTitle>
                <p className="text-muted">{text}</p>
              </Card>
            </li>
          ))}
        </ol>
      </PageContainer>

      {categories.length > 0 && (
        <PageContainer className="pb-12">
          <h2 className="mb-2 text-3xl">{h.topicsTitle}</h2>
          <p className="mb-6 text-lg text-muted">{h.topicsText}</p>
          <ul className="mb-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.id}>
                <CategoryCard
                  category={category}
                  locale={locale}
                  dict={dict}
                  lessonCount={lessonsByCategory.get(category.id)?.length ?? 0}
                />
              </li>
            ))}
          </ul>
          <ButtonLink href={`/${locale}/learn`} variant="outline">
            {dict.learn.viewAll}
          </ButtonLink>
        </PageContainer>
      )}

      <PageContainer>
        <Alert variant="info" title={h.noticeTitle}>
          {h.noticeText}
        </Alert>
      </PageContainer>
    </>
  );
}
