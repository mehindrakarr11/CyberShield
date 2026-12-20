import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { ScenarioPlayer } from "@/components/practice/ScenarioPlayer";
import { Alert } from "@/components/ui/Alert";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PageContainer } from "@/components/ui/PageContainer";
import { localeNames } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { loadLocale } from "@/lib/i18n/server";
import { localizeScenario } from "@/lib/learn/localize";
import { getScenarioBySlug } from "@/lib/queries/practice";
import { getCurrentUser } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/scenarios/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const { supabase } = await getCurrentUser();
  const scenario = supabase ? await getScenarioBySlug(supabase, slug).catch(() => null) : null;
  if (!scenario || !(locale === "en" || locale === "kn" || locale === "hi")) return {};
  return { title: localizeScenario(scenario, locale).title };
}

export default async function ScenarioPage({ params }: PageProps<"/[locale]/scenarios/[slug]">) {
  const { locale, dict } = await loadLocale(params);
  const { slug } = await params;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const scenario = await getScenarioBySlug(supabase, slug);
  if (!scenario || scenario.steps.length === 0) notFound();
  const player = localizeScenario(scenario, locale);
  const backHref = `/${locale}/scenarios`;

  return (
    <PageContainer className="py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs
          label={dict.nav.breadcrumb}
          items={[{ label: dict.scenario.title, href: backHref }, { label: player.title }]}
        />
        <h1 className="mb-6 text-3xl">{player.title}</h1>
        {player.usedFallback && locale !== "en" && (
          <div className="mb-6">
            <Alert variant="info">
              {format(dict.common.fallbackNotice, { language: localeNames[locale] })}
            </Alert>
          </div>
        )}
        <ScenarioPlayer
          // a fresh player when the language changes
          key={locale}
          scenario={player}
          backHref={backHref}
          locale={locale}
          labels={{
            sms: dict.scenario.channelSms,
            whatsapp: dict.scenario.channelWhatsapp,
            email: dict.scenario.channelEmail,
            call: dict.scenario.channelCall,
            website: dict.scenario.channelWebsite,
            social: dict.scenario.channelSocial,
            other: dict.scenario.channelOther,
            from: dict.scenario.from,
            start: dict.scenario.start,
            fictionalNote: dict.scenario.fictionalNote,
            stepOf: dict.scenario.stepOf,
            whatDoYouDo: dict.scenario.whatDoYouDo,
            chooseOne: dict.scenario.chooseOne,
            confirm: dict.scenario.confirm,
            safeChoice: dict.scenario.safeChoice,
            riskyChoice: dict.scenario.riskyChoice,
            yourChoice: dict.scenario.yourChoice,
            next: dict.scenario.next,
            seeSummary: dict.scenario.seeSummary,
            summaryTitle: dict.scenario.summaryTitle,
            summaryScore: dict.scenario.summaryScore,
            summaryGreat: dict.scenario.summaryGreat,
            summaryTryAgain: dict.scenario.summaryTryAgain,
            recapTitle: dict.scenario.recapTitle,
            saving: dict.scenario.saving,
            saved: dict.scenario.saved,
            saveError: dict.scenario.saveError,
            retrySave: dict.scenario.retrySave,
            replay: dict.scenario.replay,
            backToScenarios: dict.scenario.backToScenarios,
            newBadgeTitle: dict.achievements.newBadgeTitle,
            newBadgeName: dict.achievements.newBadgeName,
            viewAchievements: dict.achievements.viewAchievements,
          }}
        />
      </div>
    </PageContainer>
  );
}
