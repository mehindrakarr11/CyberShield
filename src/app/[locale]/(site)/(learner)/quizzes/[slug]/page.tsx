import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { QuizPlayer } from "@/components/practice/QuizPlayer";
import { Alert } from "@/components/ui/Alert";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PageContainer } from "@/components/ui/PageContainer";
import { localeNames } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { loadLocale } from "@/lib/i18n/server";
import { localizeQuiz } from "@/lib/learn/localize";
import { getQuizForTaking } from "@/lib/queries/practice";
import { getCurrentUser } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/quizzes/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const { supabase } = await getCurrentUser();
  const quiz = supabase ? await getQuizForTaking(supabase, slug).catch(() => null) : null;
  if (!quiz || !(locale === "en" || locale === "kn" || locale === "hi")) return {};
  return { title: localizeQuiz(quiz, locale).title };
}

export default async function QuizPage({ params }: PageProps<"/[locale]/quizzes/[slug]">) {
  const { locale, dict } = await loadLocale(params);
  const { slug } = await params;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const quiz = await getQuizForTaking(supabase, slug);
  if (!quiz || quiz.questions.length === 0) notFound();
  const player = localizeQuiz(quiz, locale);
  const backHref = `/${locale}/quizzes`;
  const q = dict.quiz;

  return (
    <PageContainer className="py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs
          label={dict.nav.breadcrumb}
          items={[{ label: q.title, href: backHref }, { label: player.title }]}
        />
        <h1 className="mb-2 text-3xl">{player.title}</h1>
        {player.description && <p className="mb-6 text-lg text-muted">{player.description}</p>}
        {player.usedFallback && locale !== "en" && (
          <div className="mb-6">
            <Alert variant="info">
              {format(dict.common.fallbackNotice, { language: localeNames[locale] })}
            </Alert>
          </div>
        )}
        <QuizPlayer
          key={locale}
          quiz={player}
          locale={locale}
          backHref={backHref}
          labels={{
            questionOf: q.questionOf,
            answeredCount: q.answeredCount,
            previous: q.previous,
            next: q.next,
            submit: q.submit,
            answerAll: q.answerAll,
            saveError: q.saveError,
            chooseOne: q.chooseOne,
            backToQuizzes: q.backToQuizzes,
          }}
        />
      </div>
    </PageContainer>
  );
}
