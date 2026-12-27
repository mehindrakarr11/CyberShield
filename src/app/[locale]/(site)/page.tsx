import Image from "next/image";
import { BookOpen, ListChecks, Route, ShieldAlert, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { CategoryCard } from "@/components/learning/CategoryCard";
import { LogoMark } from "@/components/layout/LogoMark";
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
    {
      icon: BookOpen,
      title: h.step1Title,
      text: h.step1Text,
      image: "/images/scam-alert-sms.jpg",
      imageAlt: dict.detect.messageCardTitle,
    },
    {
      icon: Route,
      title: h.step2Title,
      text: h.step2Text,
      image: "/images/phishing-url-shield.jpg",
      imageAlt: dict.detect.urlCardTitle,
    },
    {
      icon: ListChecks,
      title: h.step3Title,
      text: h.step3Text,
      image: "/images/online-payment-safety.jpg",
      imageAlt: h.heroTitle,
    },
  ];

  return (
    <>
      <section className="bg-hero-surface border-b border-line">
        <PageContainer className="py-14 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3.5 py-1 text-sm font-semibold text-teal-800 ring-1 ring-inset ring-teal-700/20">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 text-teal-700" />
                {dict.site.tagline}
              </p>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-navy-950 sm:text-5xl">
                {h.heroTitle}
              </h1>
              <p className="mb-8 text-xl leading-relaxed text-muted">{h.heroText}</p>
              <div className="flex flex-wrap gap-3.5">
                <ButtonLink href={`/${locale}/learn`} size="lg">
                  {h.startLearning}
                </ButtonLink>
                <ButtonLink href={`/${locale}/register`} variant="secondary" size="lg">
                  {h.createAccount}
                </ButtonLink>
                <ButtonLink href={`/${locale}/login`} variant="outline" size="lg">
                  {dict.nav.login}
                </ButtonLink>
              </div>
            </div>

            <div aria-hidden="true" className="hidden lg:flex lg:items-center lg:justify-center">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-full bg-gradient-to-br from-amber-200/80 via-rose-100/70 to-teal-200/80 p-6 shadow-xl ring-2 ring-dashed ring-amber-500/45">
                <div className="flex h-52 w-52 items-center justify-center rounded-full bg-white/85 shadow-inner ring-1 ring-white">
                  <LogoMark className="h-44 w-44 drop-shadow-lg" />
                </div>
              </div>
            </div>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="-mt-6 pb-4">
        <section className="rounded-2xl border border-teal-200/80 bg-gradient-to-r from-navy-950 via-navy-900 to-teal-800 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-wrap items-center gap-6">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/25">
              <ShieldAlert aria-hidden="true" className="h-8 w-8 text-teal-100" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="mb-1 text-2xl font-bold text-white">{dict.detect.homeTitle}</h2>
              <p className="text-lg text-teal-100/95">{dict.detect.homeText}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={`/${locale}/detect/message`} variant="onDarkSolid">
                {dict.detect.dashMessage}
              </ButtonLink>
              <ButtonLink href={`/${locale}/detect/url`} variant="onDarkOutline">
                {dict.detect.dashUrl}
              </ButtonLink>
            </div>
          </div>
        </section>
      </PageContainer>

      <PageContainer className="pt-4">
        <Alert variant="error" title={dict.common.riskTitle}>
          {dict.common.riskText}
        </Alert>
      </PageContainer>

      <PageContainer className="py-12">
        <h2 className="mb-6 text-3xl">{h.stepsTitle}</h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text, image, imageAlt }, i) => (
            <li key={title}>
              <Card className="group flex h-full flex-col overflow-hidden p-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-600/50 hover:shadow-card-hover">
                <div className="relative aspect-video w-full overflow-hidden border-b border-line bg-navy-50">
                  <Image
                    src={image}
                    alt={imageAlt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-700/15 transition-colors group-hover:bg-teal-700 group-hover:text-white">
                      <Icon aria-hidden="true" className="h-6 w-6" />
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-100 text-sm font-bold text-navy-950">
                      {i + 1}
                    </span>
                  </div>
                  <CardTitle>{title}</CardTitle>
                  <p className="text-muted">{text}</p>
                </div>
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
