import { NotConfigured } from "@/components/layout/NotConfigured";
import { ContentList } from "@/components/admin/ContentList";
import { loadLocale } from "@/lib/i18n/server";
import { getAdminQuizList, getCategoryOptions } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function AdminQuizzesPage({ params }: PageProps<"/[locale]/admin/quizzes">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const [rows, categories] = await Promise.all([
    getAdminQuizList(supabase),
    getCategoryOptions(supabase),
  ]);

  return (
    <ContentList
      title={dict.admin.quizzes}
      intro={dict.adminEdit.quizzesIntro}
      newLabel={dict.adminEdit.newQuiz}
      basePath={`/${locale}/admin/quizzes`}
      countLabel={dict.adminEdit.colQuestions}
      archiveKind="quizzes"
      rows={rows}
      categories={categories}
      locale={locale}
      dict={dict}
    />
  );
}
