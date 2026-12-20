import { QuizEditor } from "@/components/admin/editor/QuizEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { newQuizDraft } from "@/lib/admin/defaults";
import { loadLocale } from "@/lib/i18n/server";
import { getEditorOptions } from "@/lib/queries/editor-options";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function NewQuizPage({ params }: PageProps<"/[locale]/admin/quizzes/new">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const options = await getEditorOptions(supabase, locale);

  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.newQuiz}</h1>
      <QuizEditor
        initial={newQuizDraft()}
        {...options}
        t={dict.adminEdit}
        locale={locale}
        justSaved={false}
      />
    </>
  );
}
