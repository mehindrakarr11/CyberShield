import { DashboardView } from "@/components/dashboard/DashboardView";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { loadLocale } from "@/lib/i18n/server";
import { getDetectionSummary } from "@/lib/queries/detection";
import { getLearnerSnapshot } from "@/lib/queries/progress";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/dashboard">) =>
  pageTitle(params, (d) => d.nav.dashboard);

export default async function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase, user, profile } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  // The scam-check totals are an extra: if they cannot be loaded the rest of the page still works.
  const [data, detection] = await Promise.all([
    getLearnerSnapshot(supabase, user.id),
    getDetectionSummary(supabase, user.id).catch(() => null),
  ]);

  return (
    <DashboardView
      data={data}
      name={profile?.full_name ?? ""}
      locale={locale}
      dict={dict}
      detection={detection}
    />
  );
}
