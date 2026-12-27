import { BookOpen, CheckCircle2, ListChecks, Medal, Route, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { BadgeIcon } from "@/components/achievements/BadgeIcon";
import { StatCard } from "@/components/dashboard/StatCard";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatDate } from "@/lib/i18n/date";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import { nextLesson, recentActivity, summarizeProgress } from "@/lib/progress/calc";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import type { LearnerSnapshot } from "@/lib/queries/progress";

/** The dashboard screen. It only draws what it is given, so it can be tested with sample data. */
export function DashboardView({
  data,
  name,
  locale,
  dict,
  detection = null,
}: {
  data: LearnerSnapshot;
  name: string;
  locale: Locale;
  dict: Dictionary;
  /** the learner's saved scam checks (null when they could not be loaded) */
  detection?: { total: number; high: number } | null;
}) {
  const d = dict.dashboard;
  const summary = summarizeProgress(
    data,
    data.categories.map((c) => c.id),
  );
  const categoryById = new Map(data.categories.map((c) => [c.id, c]));

  // "Continue learning"
  const next = nextLesson(
    data.categories.map((c) => c.id),
    data.lessons,
    data.completedLessonIds,
  );
  const nextCategory = next && categoryById.get(next.category_id);
  const started = summary.lessons.done > 0;

  // Recent activity (last 5 lessons, scenarios or quizzes)
  const activity = recentActivity({
    categories: data.categories,
    lessons: data.lessons,
    lessonCompletions: data.lessonProgress,
    scenarios: data.scenarios,
    scenarioAttempts: data.scenarioAttempts,
    quizzes: data.quizzes,
    quizAttempts: data.quizAttempts,
  });

  // Most recently earned badge
  const latest = [...data.earned.entries()].sort((a, b) => Date.parse(b[1]) - Date.parse(a[1]))[0];
  const latestBadge = latest && data.badges.find((b) => b.id === latest[0]);

  return (
    <PageContainer className="space-y-8 py-10">
      <div className="bg-hero-surface rounded-2xl border border-line p-6 shadow-card sm:p-8">
        <h1 className="mb-4 text-3xl font-bold tracking-tight text-navy-950">
          {format(d.welcome, { name: name })}
        </h1>
        <h2 className="mb-3 text-xl font-semibold text-navy-950">{d.overallTitle}</h2>
        <ProgressBar
          value={summary.lessons.percent}
          label={format(d.overallText, {
            done: summary.lessons.done,
            total: summary.lessons.total,
          })}
        />
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <li>
          <StatCard
            icon={BookOpen}
            label={d.cardLessons}
            value={summary.lessons.done}
            of={format(d.ofTotal, { total: summary.lessons.total })}
          />
        </li>
        <li>
          <StatCard
            icon={Route}
            label={d.cardScenarios}
            value={summary.scenarios.done}
            of={format(d.ofTotal, { total: summary.scenarios.total })}
          />
        </li>
        <li>
          <StatCard
            icon={ListChecks}
            label={d.cardQuizzes}
            value={summary.quizzes.done}
            of={format(d.ofTotal, { total: summary.quizzes.total })}
          />
        </li>
        <li>
          <StatCard
            icon={Medal}
            label={d.cardBadges}
            value={data.earned.size}
            of={format(d.ofTotal, { total: data.badges.length })}
          />
        </li>
      </ul>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-2xl">{d.continueTitle}</h2>
          {next && nextCategory ? (
            <>
              <p className="text-sm font-semibold text-muted">
                {started ? d.continueNext : d.continueFirst}
              </p>
              <p className="mb-1 text-xl font-bold text-navy-950">{t(next.title, locale)}</p>
              <p className="mb-4 text-muted">{t(nextCategory.name, locale)}</p>
              <ButtonLink href={`/${locale}/learn/${nextCategory.slug}/${next.slug}`}>
                {d.continueButton}
              </ButtonLink>
            </>
          ) : data.lessons.length === 0 ? (
            <p className="text-muted">{d.noLessons}</p>
          ) : (
            <>
              <p className="mb-4 flex items-start gap-2 text-lg">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-1 h-6 w-6 shrink-0 text-success-fg"
                />
                {d.allDone}
              </p>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={`/${locale}/scenarios`}>{dict.nav.scenarios}</ButtonLink>
                <ButtonLink href={`/${locale}/quizzes`} variant="outline">
                  {dict.nav.quizzes}
                </ButtonLink>
              </div>
            </>
          )}
        </Card>

        {latestBadge && latest && (
          <Card>
            <h2 className="mb-3 text-2xl">{d.latestBadge}</h2>
            <div className="mb-4 flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-teal-100">
                <BadgeIcon name={latestBadge.icon} className="h-9 w-9 text-teal-800" />
              </span>
              <div>
                <p className="text-xl font-bold text-navy-950">{t(latestBadge.name, locale)}</p>
                <p className="text-muted">{t(latestBadge.description, locale)}</p>
                <p className="text-sm text-muted">
                  {format(dict.achievements.earnedOn, { date: formatDate(latest[1], locale) })}
                </p>
              </div>
            </div>
            <ButtonLink href={`/${locale}/achievements`} variant="outline">
              {d.seeAchievements}
            </ButtonLink>
          </Card>
        )}
      </div>

      <section className="rounded-2xl border border-teal-200/80 bg-gradient-to-r from-navy-950 via-navy-900 to-teal-800 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/25">
            <ShieldAlert aria-hidden="true" className="h-7 w-7 text-teal-100" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold text-white">{dict.detect.dashTitle}</h2>
            <p className="text-teal-100/95">{dict.detect.dashText}</p>
            {detection && detection.total > 0 && (
              <p className="mt-1 font-semibold">
                <Link
                  href={`/${locale}/detect/history`}
                  className="text-white underline decoration-teal-200 hover:text-teal-100"
                >
                  {format(dict.detect.dashSummary, {
                    total: detection.total,
                    high: detection.high,
                  })}
                </Link>
              </p>
            )}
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

      <Alert variant="error" title={dict.common.riskTitle}>
        {dict.common.riskText}
      </Alert>

      {data.categories.length > 0 && (
        <section aria-labelledby="topics">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="topics" className="text-2xl">
              {d.topicsTitle}
            </h2>
            <Link
              href={`/${locale}/progress`}
              className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
            >
              {d.seeProgress}
            </Link>
          </div>
          <ul className="grid gap-5 md:grid-cols-2">
            {summary.categories.map((row) => {
              const category = categoryById.get(row.categoryId)!;
              return (
                <li key={row.categoryId}>
                  <Card className="h-full">
                    <h3 className="mb-2 text-xl">
                      <Link href={`/${locale}/learn/${category.slug}`} className="hover:underline">
                        {t(category.name, locale)}
                      </Link>
                    </h3>
                    <ProgressBar
                      value={row.lessons.percent}
                      label={format(d.topicLessons, {
                        done: row.lessons.done,
                        total: row.lessons.total,
                      })}
                    />
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="recent">
        <h2 id="recent" className="mb-4 text-2xl">
          {d.recentTitle}
        </h2>
        {activity.length === 0 ? (
          <p className="text-muted">{d.recentEmpty}</p>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            {activity.map((item) => {
              const title = t(item.title, locale);
              const text =
                item.kind === "lesson"
                  ? format(d.activityLesson, { title })
                  : item.kind === "scenario"
                    ? format(d.activityScenario, { title })
                    : format(d.activityQuiz, { title, percent: item.percent ?? 0 });
              return (
                <li
                  key={`${item.kind}-${item.at}-${item.path}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 transition-colors hover:bg-navy-50/70"
                >
                  <Link
                    href={`/${locale}${item.path}`}
                    className="font-semibold text-teal-700 underline"
                  >
                    {text}
                  </Link>
                  <span className="text-sm text-muted">{formatDate(item.at, locale)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </PageContainer>
  );
}
