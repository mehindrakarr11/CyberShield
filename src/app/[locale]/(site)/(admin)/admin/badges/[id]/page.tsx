import { notFound } from "next/navigation";
import { BadgeEditor } from "@/components/admin/editor/BadgeEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { isUuid } from "@/lib/admin/ids";
import { loadLocale } from "@/lib/i18n/server";
import { getBadgeDraft } from "@/lib/queries/admin";
import { getEditorOptions } from "@/lib/queries/editor-options";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function EditBadgePage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/badges/[id]">) {
  const { locale, dict } = await loadLocale(params);
  const { id } = await params;
  const { saved } = await searchParams;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  if (!isUuid(id)) notFound();
  const draft = await getBadgeDraft(supabase, id);
  if (!draft) notFound();
  const { categories } = await getEditorOptions(supabase, locale);
  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.editBadge}</h1>
      <BadgeEditor
        key={draft.id}
        initial={draft}
        categories={categories}
        t={dict.adminEdit}
        locale={locale}
        justSaved={saved === "1"}
      />
    </>
  );
}
