import { CheckCircle2, CircleAlert } from "lucide-react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { localeNames, type Locale } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import { translationTarget, type ContentKind } from "@/lib/readiness/calc";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Readiness } from "@/lib/readiness/calc";

// Where to edit each kind of item.
const editPath: Record<ContentKind, string> = {
  categories: "categories",
  lessons: "lessons",
  scenarios: "scenarios",
  quizzes: "quizzes",
  resources: "resources",
};

/** The readiness report screen. It only draws what it is given, so it can be tested with sample data. */
export function ReadinessView({
  report,
  locale,
  dict,
}: {
  report: Readiness | null;
  locale: Locale;
  dict: Dictionary;
}) {
  const a = dict.admin;
  const kinds: ContentKind[] = ["categories", "lessons", "scenarios", "quizzes", "resources"];
  const status = (met: boolean) =>
    met ? (
      <span className="inline-flex items-center gap-2 font-semibold text-success-fg">
        <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
        {a.targetMet}
      </span>
    ) : (
      <span className="inline-flex items-center gap-2 font-semibold text-warning-fg">
        <CircleAlert aria-hidden="true" className="h-5 w-5" />
        {a.targetNotMet}
      </span>
    );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-2 text-3xl">{a.readiness}</h1>
        <p className="text-muted">{a.readinessIntro}</p>
      </div>

      {!report ? (
        <Alert variant="error">{a.readinessError}</Alert>
      ) : (
        <>
          <section aria-labelledby="targets">
            <h2 id="targets" className="mb-3 text-2xl">
              {a.targetsTitle}
            </h2>
            <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
              <table className="w-full min-w-[32rem] text-left">
                <thead className="bg-navy-100 text-navy-950">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">
                      {a.colContent}
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      {a.colPublished}
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      {a.colTarget}
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      <span className="sr-only">
                        {a.targetMet} / {a.targetNotMet}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {kinds.map((k) => (
                    <tr key={k} className="border-t border-line">
                      <th scope="row" className="px-4 py-3 font-semibold">
                        {a[k]}
                      </th>
                      <td className="px-4 py-3">{report.counts[k].published}</td>
                      <td className="px-4 py-3">≥ {report.counts[k].target}</td>
                      <td className="px-4 py-3">{status(report.counts[k].met)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="translation">
            <h2 id="translation" className="mb-1 text-2xl">
              {a.translationTitle}
            </h2>
            <p className="mb-3 text-muted">{a.translationHint}</p>
            <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
              <table className="w-full min-w-[32rem] text-left">
                <thead className="bg-navy-100 text-navy-950">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">
                      {a.colLanguage}
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      {a.colComplete}
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      <span className="sr-only">
                        {a.colTarget} ≥ {translationTarget}%
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(["en", "kn", "hi"] as const).map((l) => {
                    const c = report.coverage[l];
                    return (
                      <tr key={l} className="border-t border-line">
                        <th scope="row" lang={l} className="px-4 py-3 font-semibold">
                          {localeNames[l]}
                        </th>
                        <td className="px-4 py-3">
                          {format(a.coverageText, {
                            percent: c.percent,
                            done: c.complete,
                            total: c.total,
                          })}
                        </td>
                        <td className="px-4 py-3">{status(c.met)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="review">
            <h2 id="review" className="mb-3 text-2xl">
              {a.reviewTitle}
            </h2>
            {report.missingReviewer.length === 0 ? (
              <p className="flex items-center gap-2 text-success-fg">
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
                {a.reviewOk}
              </p>
            ) : (
              <Card>
                <p className="mb-2 font-semibold">{a.reviewMissing}</p>
                <ul className="list-disc space-y-1 pl-6">
                  {report.missingReviewer.map((i) => (
                    <li key={i.id}>
                      <Link
                        className="font-semibold text-teal-700 underline"
                        href={`/${locale}/admin/${editPath[i.kind]}/${i.id}`}
                      >
                        {t(i.title, locale)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </section>

          <section aria-labelledby="todo">
            <h2 id="todo" className="mb-3 text-2xl">
              {a.todoTitle}
            </h2>
            {report.todo.length === 0 ? (
              <p className="text-muted">
                {report.coverage.en.total === 0 ? a.readinessEmpty : a.todoNone}
              </p>
            ) : (
              <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full min-w-[32rem] text-left">
                  <thead className="bg-navy-100 text-navy-950">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-bold">
                        {a.colContent}
                      </th>
                      <th scope="col" className="px-4 py-3 font-bold">
                        {a.colMissing}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.todo.map(({ item, missing }) => (
                      <tr key={item.id} className="border-t border-line">
                        <th scope="row" className="px-4 py-3 font-semibold">
                          <Link
                            className="text-teal-700 underline"
                            href={`/${locale}/admin/${editPath[item.kind]}/${item.id}`}
                          >
                            {t(item.title, locale)}
                          </Link>
                          <span className="block text-sm font-normal text-muted">
                            {a[item.kind]}
                          </span>
                        </th>
                        <td className="px-4 py-3">
                          <span className="flex flex-wrap gap-2">
                            {missing.map((l) => (
                              <Badge key={l} variant="warning">
                                <span lang={l}>{localeNames[l as Locale]}</span>
                              </Badge>
                            ))}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
