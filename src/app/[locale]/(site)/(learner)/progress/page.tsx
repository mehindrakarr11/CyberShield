import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { ProgressView } from "@/components/progress/ProgressView";
import { loadLocale } from "@/lib/i18n/server";
import { getLearnerSnapshot } from "@/lib/queries/progress";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/progress">) =>
  pageTitle(params, (d) => d.progress.title);

export default async function ProgressPage({ params }: PageProps<"/[locale]/progress">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const data = await getLearnerSnapshot(supabase, user.id);
  return <ProgressView data={data} locale={locale} dict={dict} />;
}
