import { CheckCircle2, XCircle } from "lucide-react";
import { notFound } from "next/navigation";
import { NewBadgeAlert } from "@/components/achievements/NewBadgeAlert";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { localeNames } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { localized, t } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import { getOwnedBadgesByCode } from "@/lib/queries/progress";
import { getQuizResult } from "@/lib/queries/practice";
import { getCurrentUser } from "@/lib/supabase/server";

const isUuid = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export default async function QuizResultPage({
  params,
  searchParams,
}: PageProps<"/[locale]/quizzes/[slug]/result/[attemptId]">) {
  const { locale, dict } = await loadLocale(params);
  const { slug, attemptId } = await params;
  const q = dict.quiz;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;
  if (!isUuid(attemptId)) notFound();

  // "?earned=code1,code2" is added by the quiz action right after a badge is earned.
  // Only badges this learner really owns are named, so the address cannot be used to show a fake one.
  const earnedParam = (await searchParams).earned;
  const codes = (typeof earnedParam === "string" ? earnedParam.split(",") : [])
    .filter((c) => /^[a-z0-9_]{1,40}$/.test(c))
    .slice(0, 10);
  const earnedBadges = codes.length ? await getOwnedBadgesByCode(supabase, user.id, codes) : [];

  const result = await getQuizResult(supabase, user.id, attemptId);
  if (!result || result.quiz.slug !== slug) notFound();
  const { attempt, quiz, questions } = result;

  const quizzesHref = `/${locale}/quizzes`;
  const usedFallback = questions.some(
    (question) =>
      localized(question.question_text, locale).isFallback ||
      localized(question.explanation, locale).isFallback,
  );

  return (
    <PageContainer className="py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs
          label={dict.nav.breadcrumb}
          items={[
            { label: q.title, href: quizzesHref },
            { label: t(quiz.title, locale), href: `${quizzesHref}/${quiz.slug}` },
            { label: q.resultTitle },
          ]}
        />
        <h1 className="mb-6 text-3xl">{q.resultTitle}</h1>

        <div className="mb-8">
          <Alert
            variant={attempt.passed ? "success" : "warning"}
            title={attempt.passed ? q.passed : q.notPassed}
          >
            <p className="text-lg font-semibold">
              {format(q.scoreLine, {
                score: attempt.score,
                total: attempt.total_questions,
                percent: attempt.percentage,
              })}
            </p>
            <p>
              {attempt.passed
                ? q.passedMsg
                : format(q.failedMsg, { percent: quiz.pass_percentage })}
            </p>
          </Alert>
        </div>

        <div className="mb-8 empty:hidden">
          <NewBadgeAlert
            names={earnedBadges.map((b) => t(b.name, locale))}
            href={`/${locale}/achievements`}
            labels={dict.achievements}
          />
        </div>

        {usedFallback && locale !== "en" && (
          <div className="mb-6">
            <Alert variant="info">
              {format(dict.common.fallbackNotice, { language: localeNames[locale] })}
            </Alert>
          </div>
        )}

        <section aria-labelledby="review" className="mb-8">
          <h2 id="review" className="mb-4 text-2xl">
            {q.reviewTitle}
          </h2>
          <ol className="space-y-5">
            {questions.map((question, i) => {
              const selected = question.options.find((o) => o.id === question.selected_option_id);
              const correct = question.options.find((o) => o.is_correct);
              const isCorrect = !!selected && selected.id === correct?.id;
              return (
                <li key={question.id}>
                  <Card>
                    <p className="mb-1 text-sm font-semibold text-muted">
                      {format(q.questionOf, { current: i + 1, total: questions.length })}
                    </p>
                    <h3 className="mb-3 text-xl">{t(question.question_text, locale)}</h3>
                    <p className="mb-3">
                      <Badge variant={isCorrect ? "success" : "danger"}>
                        <span className="inline-flex items-center gap-1">
                          {isCorrect ? (
                            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                          ) : (
                            <XCircle aria-hidden="true" className="h-4 w-4" />
                          )}
                          {isCorrect ? q.correct : q.incorrect}
                        </span>
                      </Badge>
                    </p>
                    <p>
                      <span className="font-bold">{q.yourAnswer}:</span>{" "}
                      {selected ? t(selected.option_text, locale) : "-"}
                    </p>
                    {!isCorrect && correct && (
                      <p>
                        <span className="font-bold text-success-fg">{q.correctAnswer}:</span>{" "}
                        {t(correct.option_text, locale)}
                      </p>
                    )}
                    <p className="mt-3 rounded-lg bg-navy-50 p-3">
                      <span className="font-bold">{q.explanation}</span>{" "}
                      {t(question.explanation, locale)}
                    </p>
                  </Card>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href={`${quizzesHref}/${quiz.slug}`}>{q.retake}</ButtonLink>
          <ButtonLink href={quizzesHref} variant="outline">
            {q.backToQuizzes}
          </ButtonLink>
        </div>
      </div>
    </PageContainer>
  );
}
