import { ActiveList } from "@/components/admin/ActiveList";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { loadLocale } from "@/lib/i18n/server";
import { t } from "@/lib/i18n/localized";
import { getAdminCategoryList } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function AdminCategoriesPage({
  params,
}: PageProps<"/[locale]/admin/categories">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const rows = await getAdminCategoryList(supabase);

  return (
    <ActiveList
      title={dict.admin.categories}
      intro={dict.adminEdit.categoriesIntro}
      newLabel={dict.adminEdit.newCategory}
      basePath={`/${locale}/admin/categories`}
      detailLabel={dict.adminEdit.fieldSlug}
      rows={rows.map((r) => ({
        id: r.id,
        name: t(r.name, locale),
        detail: r.slug,
        order: r.sort_order,
        active: r.is_active,
      }))}
      dict={dict}
    />
  );
}
