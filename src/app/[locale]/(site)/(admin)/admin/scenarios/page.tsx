import { NotConfigured } from "@/components/layout/NotConfigured";
import { ContentList } from "@/components/admin/ContentList";
import { loadLocale } from "@/lib/i18n/server";
import { getAdminScenarioList, getCategoryOptions } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function AdminScenariosPage({
  params,
}: PageProps<"/[locale]/admin/scenarios">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const [rows, categories] = await Promise.all([
    getAdminScenarioList(supabase),
    getCategoryOptions(supabase),
  ]);

  return (
    <ContentList
      title={dict.admin.scenarios}
      intro={dict.adminEdit.scenariosIntro}
      newLabel={dict.adminEdit.newScenario}
      basePath={`/${locale}/admin/scenarios`}
      countLabel={dict.adminEdit.colSteps}
      archiveKind="scenarios"
      rows={rows}
      categories={categories}
      locale={locale}
      dict={dict}
    />
  );
}
