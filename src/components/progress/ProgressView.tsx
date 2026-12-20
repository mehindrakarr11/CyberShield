import { ListChecks } from "lucide-react";
import Link from "next/link";
import { ScoreChartLazy } from "@/components/progress/ScoreChartLazy";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatDate } from "@/lib/i18n/date";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import { scoreSeries, summarizeProgress } from "@/lib/progress/calc";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { LearnerSnapshot } from "@/lib/queries/progress";

/** The progress screen. It only draws what it is given, so it can be tested with sample data. */
export function ProgressView({
  data,
  locale,
  dict,
}: {
  data: LearnerSnapshot;
  locale: Locale;
  dict: Dictionary;
}) {
  const p = dict.progress;
  const summary = summarizeProgress(
    data,
    data.categories.map((c) => c.id),
  );
  const quizById = new Map(data.quizzes.map((q) => [q.id, q]));

  const line = (label: string, c: { done: number; total: number; percent: number }) => (
    <ProgressBar
      value={c.percent}
      label={`${label}: ${format(p.itemsDone, { done: c.done, total: c.total })}`}
    />
  );

  const chartData = scoreSeries(data.quizAttempts).map((point) => ({
    attempt: point.attempt,
    percent: point.percent,
    dateText: formatDate(point.date, locale),
  }));

  return (
    <PageContainer className="space-y-10 py-10">
      <div>
        <h1 className="mb-2 text-3xl">{p.title}</h1>
        <p className="text-lg text-muted">{p.intro}</p>
      </div>

      <Card>
        <h2 className="mb-4 text-2xl">{p.overallTitle}</h2>
        <div className="space-y-4">
          {line(p.lessons, summary.lessons)}
          {line(p.scenarios, summary.scenarios)}
          {line(p.quizzes, summary.quizzes)}
        </div>
      </Card>

      <section aria-labelledby="topics">
        <h2 id="topics" className="mb-4 text-2xl">
          {p.topicsTitle}
        </h2>
        {summary.categories.length === 0 ? (
          <p className="text-muted">{p.noTopics}</p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {summary.categories.map((row) => {
              const category = data.categories.find((c) => c.id === row.categoryId)!;
              return (
                <li key={row.categoryId}>
                  <Card className="h-full">
                    <h3 className="mb-3 text-xl">
                      <Link href={`/${locale}/learn/${category.slug}`} className="hover:underline">
                        {t(category.name, locale)}
                      </Link>
                    </h3>
                    <div className="space-y-3">
                      {line(p.lessons, row.lessons)}
                      {line(p.scenarios, row.scenarios)}
                      {line(p.quizzes, row.quizzes)}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="history">
        <h2 id="history" className="mb-4 text-2xl">
          {p.historyTitle}
        </h2>
        {data.quizAttempts.length === 0 ? (
          <EmptyState icon={ListChecks} title={p.noHistory}>
            <ButtonLink href={`/${locale}/quizzes`} variant="outline">
              {p.takeQuiz}
            </ButtonLink>
          </EmptyState>
        ) : (
          <div className="space-y-6">
            <Card>
              <h3 className="mb-1 text-xl">{p.chartTitle}</h3>
              <p className="mb-4 text-sm text-muted">{p.chartHint}</p>
              <ScoreChartLazy data={chartData} scoreLabel={p.chartScore} ariaLabel={p.chartLabel} />
            </Card>

            <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
              <table className="w-full min-w-[34rem] text-left">
                <thead className="bg-navy-100 text-navy-950">
                  <tr>
                    {[p.colQuiz, p.colDate, p.colScore, p.colResult].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 font-bold">
                        {h}
                      </th>
                    ))}
                    <th scope="col" className="px-4 py-3">
                      <span className="sr-only">{p.viewResult}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.quizAttempts.map((a) => {
                    const quiz = quizById.get(a.quiz_id);
                    return (
                      <tr key={a.id} className="border-t border-line">
                        <th scope="row" className="px-4 py-3 font-semibold">
                          {quiz ? t(quiz.title, locale) : p.unknownQuiz}
                        </th>
                        <td className="px-4 py-3">{formatDate(a.submitted_at, locale)}</td>
                        <td className="px-4 py-3">
                          {format(p.scoreText, {
                            score: a.score,
                            total: a.total_questions,
                            percent: a.percentage,
                          })}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={a.passed ? "success" : "warning"}>
                            {a.passed ? dict.quiz.passed : dict.quiz.notPassed}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {quiz && (
                            <Link
                              href={`/${locale}/quizzes/${quiz.slug}/result/${a.id}`}
                              className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
                            >
                              {p.viewResult}
                              <span className="sr-only">
                                : {t(quiz.title, locale)}, {formatDate(a.submitted_at, locale)}
                              </span>
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </PageContainer>
  );
}
