import { ContentList } from "@/components/admin/ContentList";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { loadLocale } from "@/lib/i18n/server";
import { getAdminResourceList } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function AdminResourcesPage({
  params,
}: PageProps<"/[locale]/admin/resources">) {
  const { locale, dict } = await loadLocale(params);
  const e = dict.adminEdit;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const rows = await getAdminResourceList(supabase);
  const typeLabel = {
    helpline: e.typeHelpline,
    official_portal: e.typeOfficialPortal,
    guide: e.typeGuide,
    organisation: e.typeOrganisation,
  };

  return (
    <ContentList
      title={dict.admin.resources}
      intro={e.resourcesIntro}
      newLabel={e.newResource}
      basePath={`/${locale}/admin/resources`}
      groupLabel={e.colType}
      archiveKind="resources"
      rows={rows.map((r) => ({ ...r, group: typeLabel[r.type] }))}
      categories={[]}
      locale={locale}
      dict={dict}
    />
  );
}
