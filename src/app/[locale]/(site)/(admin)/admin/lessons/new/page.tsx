import { LessonEditor } from "@/components/admin/editor/LessonEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { newLessonDraft } from "@/lib/admin/defaults";
import { loadLocale } from "@/lib/i18n/server";
import { getEditorOptions } from "@/lib/queries/editor-options";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function NewLessonPage({ params }: PageProps<"/[locale]/admin/lessons/new">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const { categories } = await getEditorOptions(supabase, locale);
  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.newLesson}</h1>
      <LessonEditor
        initial={newLessonDraft()}
        categories={categories}
        t={dict.adminEdit}
        locale={locale}
        justSaved={false}
      />
    </>
  );
}
