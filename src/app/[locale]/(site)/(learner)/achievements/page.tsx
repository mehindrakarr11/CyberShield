import { AchievementsView } from "@/components/achievements/AchievementsView";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { loadLocale } from "@/lib/i18n/server";
import { getBadges, getEarnedBadges } from "@/lib/queries/progress";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/achievements">) =>
  pageTitle(params, (d) => d.achievements.title);

export default async function AchievementsPage({ params }: PageProps<"/[locale]/achievements">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const [badges, earned] = await Promise.all([
    getBadges(supabase),
    getEarnedBadges(supabase, user.id),
  ]);
  return <AchievementsView badges={badges} earned={earned} locale={locale} dict={dict} />;
}
