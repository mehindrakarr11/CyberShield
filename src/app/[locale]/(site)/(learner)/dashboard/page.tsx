import { DashboardView } from "@/components/dashboard/DashboardView";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { loadLocale } from "@/lib/i18n/server";
import { getLearnerSnapshot } from "@/lib/queries/progress";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/dashboard">) =>
  pageTitle(params, (d) => d.nav.dashboard);

export default async function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase, user, profile } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const data = await getLearnerSnapshot(supabase, user.id);

  return <DashboardView data={data} name={profile?.full_name ?? ""} locale={locale} dict={dict} />;
}
