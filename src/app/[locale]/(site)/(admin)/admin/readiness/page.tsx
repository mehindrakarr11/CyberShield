import { ReadinessView } from "@/components/admin/ReadinessView";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { loadLocale } from "@/lib/i18n/server";
import { getReadiness } from "@/lib/queries/readiness";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function ReadinessPage({ params }: PageProps<"/[locale]/admin/readiness">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;

  let report: Awaited<ReturnType<typeof getReadiness>> | null = null;
  try {
    report = await getReadiness(supabase);
  } catch {
    report = null;
  }
  return <ReadinessView report={report} locale={locale} dict={dict} />;
}
