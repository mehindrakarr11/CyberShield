import {
  BookOpen,
  ClipboardCheck,
  FileWarning,
  LifeBuoy,
  ListChecks,
  Route,
  ScanSearch,
  ShieldAlert,
  Users,
} from "lucide-react";
import Link from "next/link";
import { ChartCard } from "@/components/admin/analytics/ChartCard";
import { StatCard } from "@/components/dashboard/StatCard";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { wrongPercent, type Analytics } from "@/lib/analytics/parse";
import { formatDate } from "@/lib/i18n/date";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import { getAdminAnalytics } from "@/lib/queries/admin";
import { getAdminDetectionStats, type DetectionStats } from "@/lib/queries/detection";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function AdminHomePage({ params }: PageProps<"/[locale]/admin">) {
  const { locale, dict } = await loadLocale(params);
  const a = dict.admin;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;

  // All numbers are counted inside the database (migration 006), never in the browser.
  let data: Analytics | null = null;
  try {
    data = await getAdminAnalytics(supabase);
  } catch {
    data = null;
  }

  // Scam checker counts (migration 007). Shown only when the database has the new tables.
  let detection: DetectionStats | null = null;
  try {
    detection = await getAdminDetectionStats(supabase);
  } catch {
    detection = null;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-2 text-3xl">{a.title}</h1>
        <p className="text-muted">{a.intro}</p>
      </div>

      {!data ? (
        <Alert variant="error">{a.loadError}</Alert>
      ) : (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <li>
              <StatCard icon={Users} label={a.statLearners} value={data.learners} />
            </li>
            <li>
              <StatCard icon={BookOpen} label={a.statLessons} value={data.publishedLessons} />
            </li>
            <li>
              <StatCard icon={LifeBuoy} label={a.statResources} value={data.publishedResources} />
            </li>
            <li>
              <StatCard
                icon={ClipboardCheck}
                label={a.statLessonsDone}
                value={data.lessonsCompleted}
              />
            </li>
            <li>
              <StatCard icon={Route} label={a.statScenariosDone} value={data.scenariosCompleted} />
            </li>
            <li>
              <StatCard icon={ListChecks} label={a.statQuizAttempts} value={data.quizAttempts} />
            </li>
          </ul>

          <PendingReview data={data} locale={locale} dict={dict} />

          {detection && (
            <section aria-labelledby="detection" className="space-y-4">
              <div>
                <h2 id="detection" className="mb-1 text-2xl">
                  {a.detectionTitle}
                </h2>
                <p className="text-muted">{a.detectionIntro}</p>
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <li>
                  <StatCard icon={ScanSearch} label={a.detScans} value={detection.scansTotal} />
                </li>
                <li>
                  <StatCard icon={ScanSearch} label={a.detScans30} value={detection.scans30Days} />
                </li>
                <li>
                  <StatCard icon={ShieldAlert} label={a.detHigh} value={detection.byLevel.high} />
                </li>
                <li>
                  <Link href={`/${locale}/admin/reports`} className="block">
                    <StatCard
                      icon={FileWarning}
                      label={a.detNewReports}
                      value={detection.reports.new}
                    />
                  </Link>
                </li>
              </ul>
              <p className="text-muted">
                {format(a.detFeedback, {
                  helpful: detection.feedback.helpful,
                  tooHigh: detection.feedback.tooHigh,
                  tooLow: detection.feedback.tooLow,
                })}
              </p>
            </section>
          )}

          <section aria-labelledby="analytics" className="space-y-5">
            <div>
              <h2 id="analytics" className="mb-1 text-2xl">
                {a.analyticsTitle}
              </h2>
              <p className="text-muted">{a.analyticsIntro}</p>
            </div>
            <div className="grid gap-5 xl:grid-cols-2">
              <ChartCard
                title={a.signupsTitle}
                hint={a.signupsHint}
                kind="line"
                data={data.signups.map((w) => ({
                  label: formatDate(w.week, locale),
                  value: w.count,
                }))}
                valueLabel={a.chartLearners}
                columnLabel={a.colWeek}
                chartAria={format(a.chartFor, { title: a.signupsTitle })}
                showTable={a.showTable}
                noData={a.noData}
              />
              <ChartCard
                title={a.completionsTitle}
                kind="bars"
                data={data.completions.map((c) => ({ label: t(c.name, locale), value: c.count }))}
                valueLabel={a.chartCompleted}
                columnLabel={dict.adminEdit.colTopic}
                chartAria={format(a.chartFor, { title: a.completionsTitle })}
                showTable={a.showTable}
                noData={a.noData}
              />
              <ChartCard
                title={a.scoresTitle}
                kind="bars"
                data={data.quizScores.map((q) => ({ label: t(q.title, locale), value: q.average }))}
                valueLabel={a.chartAverage}
                columnLabel={a.colQuiz}
                chartAria={format(a.chartFor, { title: a.scoresTitle })}
                showTable={a.showTable}
                noData={a.noData}
                max={100}
              />

              <Card>
                <h2 className="mb-1 text-xl">{a.missedTitle}</h2>
                <p className="mb-3 text-sm text-muted">{a.missedHint}</p>
                {data.mostMissed.length === 0 ? (
                  <p className="text-muted">{a.noData}</p>
                ) : (
                  <div className="relative overflow-x-auto">
                    <table className="w-full min-w-[28rem] text-left">
                      <thead className="bg-navy-100 text-navy-950">
                        <tr>
                          <th scope="col" className="px-3 py-2 font-bold">
                            {a.colQuestion}
                          </th>
                          <th scope="col" className="px-3 py-2 font-bold">
                            {a.colWrong}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.mostMissed.map((m, i) => (
                          <tr key={i} className="border-t border-line align-top">
                            <th scope="row" className="px-3 py-2 font-semibold">
                              {t(m.question, locale)}
                              <span className="block text-sm font-normal text-muted">
                                {a.colQuiz}: {t(m.quiz, locale)}
                              </span>
                            </th>
                            <td className="px-3 py-2">
                              {m.wrong} / {m.answers} ({wrongPercent(m.wrong, m.answers)}%)
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function PendingReview({
  data,
  locale,
  dict,
}: {
  data: Analytics;
  locale: string;
  dict: Awaited<ReturnType<typeof loadLocale>>["dict"];
}) {
  const a = dict.admin;
  const items = [
    { key: "lessons", label: a.lessons, count: data.pendingReview.lessons },
    { key: "scenarios", label: a.scenarios, count: data.pendingReview.scenarios },
    { key: "quizzes", label: a.quizzes, count: data.pendingReview.quizzes },
    { key: "resources", label: a.resources, count: data.pendingReview.resources },
  ].filter((i) => i.count > 0);

  return (
    <Card>
      <h2 className="mb-3 text-2xl">{a.pendingTitle}</h2>
      {items.length === 0 ? (
        <p className="text-muted">{a.pendingNone}</p>
      ) : (
        <ul className="flex flex-wrap gap-3">
          {items.map((i) => (
            <li key={i.key}>
              <Link
                href={`/${locale}/admin/${i.key}`}
                className="inline-flex min-h-11 items-center rounded-lg bg-warning-bg px-4 font-semibold text-warning-fg underline"
              >
                {i.label}: {i.count}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
