import { notFound } from "next/navigation";
import { CategoryEditor } from "@/components/admin/editor/CategoryEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { isUuid } from "@/lib/admin/ids";
import { loadLocale } from "@/lib/i18n/server";
import { getCategoryDraft } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function EditCategoryPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/categories/[id]">) {
  const { locale, dict } = await loadLocale(params);
  const { id } = await params;
  const { saved } = await searchParams;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  if (!isUuid(id)) notFound();
  const draft = await getCategoryDraft(supabase, id);
  if (!draft) notFound();
  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.editCategory}</h1>
      <CategoryEditor
        key={draft.id}
        initial={draft}
        t={dict.adminEdit}
        locale={locale}
        justSaved={saved === "1"}
      />
    </>
  );
}
