import { ReportForm } from "@/components/detect/ReportForm";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { PageContainer } from "@/components/ui/PageContainer";
import { formatDate } from "@/lib/i18n/date";
import { loadLocale } from "@/lib/i18n/server";
import { getMyReports } from "@/lib/queries/detection";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/report">) =>
  pageTitle(params, (d) => d.detect.reportTitle);

export default async function ReportPage({ params }: PageProps<"/[locale]/report">) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.detect;
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return <NotConfigured message={dict.auth.notConfigured} />;

  const reports = await getMyReports(supabase, user.id);
  const typeNames = {
    sms: t.typeSms,
    whatsapp: t.typeWhatsapp,
    email: t.typeEmail,
    website: t.typeWebsite,
    call: t.typeCall,
    other: t.typeOther,
  };
  const statusNames = {
    new: t.statusNew,
    reviewing: t.statusReviewing,
    resolved: t.statusResolved,
    dismissed: t.statusDismissed,
  };
  const statusVariant = {
    new: "neutral",
    reviewing: "warning",
    resolved: "success",
    dismissed: "neutral",
  } as const;

  return (
    <PageContainer className="max-w-3xl space-y-8 py-10">
      <div>
        <h1 className="mb-2 text-3xl sm:text-4xl">{t.reportTitle}</h1>
        <p className="text-lg text-muted">{t.reportIntro}</p>
      </div>
      <Alert variant="error" title={dict.common.riskTitle}>
        {t.reportOfficial}
      </Alert>
      <ReportForm t={t} />

      <section aria-labelledby="mine">
        <h2 id="mine" className="mb-3 text-2xl">
          {t.myReportsTitle}
        </h2>
        {reports.length === 0 ? (
          <p className="text-muted">{t.myReportsEmpty}</p>
        ) : (
          <ul className="space-y-3">
            {reports.map((r) => (
              <li key={r.id} className="rounded-xl border border-line bg-white p-4">
                <div className="mb-1 flex flex-wrap items-center gap-3">
                  <Badge variant={statusVariant[r.status]}>{statusNames[r.status]}</Badge>
                  <span className="text-sm font-semibold text-muted">
                    {typeNames[r.report_type]} · {formatDate(r.created_at, locale)}
                  </span>
                </div>
                <p className="whitespace-pre-line break-words">{r.description}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageContainer>
  );
}
