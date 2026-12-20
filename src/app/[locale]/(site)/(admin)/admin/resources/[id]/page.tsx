import { notFound } from "next/navigation";
import { ResourceEditor } from "@/components/admin/editor/ResourceEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { isUuid } from "@/lib/admin/ids";
import { loadLocale } from "@/lib/i18n/server";
import { getResourceDraft } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function EditResourcePage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/resources/[id]">) {
  const { locale, dict } = await loadLocale(params);
  const { id } = await params;
  const { saved } = await searchParams;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  if (!isUuid(id)) notFound();
  const draft = await getResourceDraft(supabase, id);
  if (!draft) notFound();
  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.editResource}</h1>
      <ResourceEditor
        key={draft.id}
        initial={draft}
        t={dict.adminEdit}
        locale={locale}
        justSaved={saved === "1"}
      />
    </>
  );
}
