import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ScanForm } from "@/components/detect/ScanForm";
import { pageTitle } from "@/components/layout/pageTitle";
import { Alert } from "@/components/ui/Alert";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/detect/message">) =>
  pageTitle(params, (d) => d.detect.messageTitle);

export default async function MessageCheckerPage({
  params,
}: PageProps<"/[locale]/detect/message">) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.detect;
  const { user } = await getCurrentUser();

  return (
    <PageContainer className="max-w-3xl space-y-6 py-10">
      <Link
        href={`/${locale}/detect`}
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-700 underline"
      >
        <ArrowLeft aria-hidden="true" className="h-5 w-5" />
        {t.title}
      </Link>
      <div>
        <h1 className="mb-2 text-3xl sm:text-4xl">{t.messageTitle}</h1>
        <p className="text-lg text-muted">{t.messageIntro}</p>
      </div>
      <Alert variant="error" title={dict.common.riskTitle}>
        {dict.common.riskText}
      </Alert>
      <ScanForm kind="message" t={t} locale={locale} loggedIn={!!user} />
    </PageContainer>
  );
}
