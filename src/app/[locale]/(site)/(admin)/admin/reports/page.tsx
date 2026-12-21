import { FileWarning } from "lucide-react";
import { ReportStatusForm } from "@/components/detect/ReportStatusForm";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/i18n/date";
import { loadLocale } from "@/lib/i18n/server";
import { getAllReports, type ReportRow } from "@/lib/queries/detection";
import { getCurrentUser } from "@/lib/supabase/server";

// Admin: scam reports sent by learners. The reporter's name is not loaded, so it cannot be shown.
export default async function AdminReportsPage({ params }: PageProps<"/[locale]/admin/reports">) {
  const { locale, dict } = await loadLocale(params);
  const a = dict.admin;
  const t = dict.detect;
  const { supabase } = await getCurrentUser();

  let reports: ReportRow[] = [];
  let failed = !supabase;
  if (supabase) {
    try {
      reports = await getAllReports(supabase);
    } catch {
      failed = true;
    }
  }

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
    new: "danger",
    reviewing: "warning",
    resolved: "success",
    dismissed: "neutral",
  } as const;

  return (
    <>
      <h1 className="mb-2 text-3xl">{a.scamReports}</h1>
      <p className="mb-6 text-muted">{a.reportsIntro}</p>

      {failed ? (
        <Alert variant="error">{a.loadError}</Alert>
      ) : reports.length === 0 ? (
        <EmptyState icon={FileWarning} title={a.noReports} />
      ) : (
        <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[44rem] text-left">
            <thead className="bg-navy-100 text-navy-950">
              <tr>
                {[a.colReported, a.colReportType, a.colReportText, a.colReportStatus].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {formatDate(r.created_at, locale)}
                  </th>
                  <td className="px-4 py-3">{typeNames[r.report_type]}</td>
                  <td className="max-w-md whitespace-pre-line break-words px-4 py-3">
                    {r.description}
                  </td>
                  <td className="space-y-2 px-4 py-3">
                    <Badge variant={statusVariant[r.status]}>{statusNames[r.status]}</Badge>
                    <ReportStatusForm
                      id={r.id}
                      current={r.status}
                      t={t}
                      labels={{
                        field: a.colReportStatus,
                        button: a.updateStatus,
                        saved: a.statusSaved,
                        failed: a.statusFailed,
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
