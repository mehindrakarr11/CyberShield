import { ContentList } from "@/components/admin/ContentList";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { loadLocale } from "@/lib/i18n/server";
import { getAdminLessonList, getCategoryOptions } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function AdminLessonsPage({ params }: PageProps<"/[locale]/admin/lessons">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const [rows, categories] = await Promise.all([
    getAdminLessonList(supabase),
    getCategoryOptions(supabase),
  ]);

  return (
    <ContentList
      title={dict.admin.lessons}
      intro={dict.adminEdit.lessonsIntro}
      newLabel={dict.adminEdit.newLesson}
      basePath={`/${locale}/admin/lessons`}
      archiveKind="lessons"
      rows={rows}
      categories={categories}
      locale={locale}
      dict={dict}
    />
  );
}
