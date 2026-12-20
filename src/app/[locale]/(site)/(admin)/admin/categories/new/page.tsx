import { CategoryEditor } from "@/components/admin/editor/CategoryEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { newCategoryDraft } from "@/lib/admin/defaults";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function NewCategoryPage({
  params,
}: PageProps<"/[locale]/admin/categories/new">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.newCategory}</h1>
      <CategoryEditor
        initial={newCategoryDraft()}
        t={dict.adminEdit}
        locale={locale}
        justSaved={false}
      />
    </>
  );
}
