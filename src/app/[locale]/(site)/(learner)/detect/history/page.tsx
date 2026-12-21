import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ClearHistoryForm } from "@/components/detect/ClearHistoryForm";
import { RiskLevelName } from "@/components/detect/ResultPanel";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { formatDate } from "@/lib/i18n/date";
import { loadLocale } from "@/lib/i18n/server";
import { getDetectionHistory } from "@/lib/queries/detection";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/detect/history">) =>
  pageTitle(params, (d) => d.detect.historyTitle);

export default async function HistoryPage({ params }: PageProps<"/[locale]/detect/history">) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.detect;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const rows = await getDetectionHistory(supabase, user.id);
  const signText = t.indicators as Record<string, string>;
  const variant = { low: "success", medium: "warning", high: "danger" } as const;

  return (
    <PageContainer className="space-y-6 py-10">
      <div>
        <h1 className="mb-2 text-3xl">{t.historyTitle}</h1>
        <p className="text-muted">{t.historyIntro}</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={ShieldCheck} title={t.historyEmpty}>
          <Link href={`/${locale}/detect`} className="font-semibold text-teal-700 underline">
            {t.title}
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[40rem] text-left">
              <thead className="bg-navy-100 text-navy-950">
                <tr>
                  {[t.colDate, t.colType, t.colScore, t.colLevel, t.colSigns].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-line align-top">
                    <th scope="row" className="px-4 py-3 font-semibold">
                      {formatDate(r.created_at, locale)}
                    </th>
                    <td className="px-4 py-3">
                      {r.detection_type === "message" ? t.typeMessage : t.typeUrl}
                    </td>
                    <td className="px-4 py-3">{r.risk_score}/100</td>
                    <td className="px-4 py-3">
                      <Badge variant={variant[r.risk_level]}>
                        <RiskLevelName level={r.risk_level} t={t} />
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <ul className="list-disc space-y-1 pl-5">
                        {r.detected_indicators.map((i) => (
                          <li key={i.code}>{signText[i.code] ?? i.code}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ClearHistoryForm t={t} />
        </>
      )}

      <div className="flex flex-wrap gap-3">
        <ButtonLink href={`/${locale}/detect/message`}>{t.dashMessage}</ButtonLink>
        <ButtonLink href={`/${locale}/detect/url`} variant="outline">
          {t.dashUrl}
        </ButtonLink>
      </div>
    </PageContainer>
  );
}
