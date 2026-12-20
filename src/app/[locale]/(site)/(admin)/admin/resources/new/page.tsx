import { ResourceEditor } from "@/components/admin/editor/ResourceEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { newResourceDraft } from "@/lib/admin/defaults";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function NewResourcePage({
  params,
}: PageProps<"/[locale]/admin/resources/new">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.newResource}</h1>
      <ResourceEditor
        initial={newResourceDraft(today)}
        t={dict.adminEdit}
        locale={locale}
        justSaved={false}
      />
    </>
  );
}
