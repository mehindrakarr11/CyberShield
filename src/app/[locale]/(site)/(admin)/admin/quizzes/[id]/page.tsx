import { notFound } from "next/navigation";
import { QuizEditor } from "@/components/admin/editor/QuizEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { loadLocale } from "@/lib/i18n/server";
import { getQuizDraft } from "@/lib/queries/admin";
import { getEditorOptions } from "@/lib/queries/editor-options";
import { getCurrentUser } from "@/lib/supabase/server";

const isUuid = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export default async function EditQuizPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/quizzes/[id]">) {
  const { locale, dict } = await loadLocale(params);
  const { id } = await params;
  const { saved } = await searchParams;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  if (!isUuid(id)) notFound();

  const draft = await getQuizDraft(supabase, id);
  if (!draft) notFound();
  const options = await getEditorOptions(supabase, locale);

  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.editQuiz}</h1>
      <QuizEditor
        // start fresh when a different quiz is opened
        key={draft.id}
        initial={draft}
        {...options}
        t={dict.adminEdit}
        locale={locale}
        justSaved={saved === "1"}
      />
    </>
  );
}
