import Image from "next/image";
import { BookOpen, FileWarning, Link2, MessageSquareWarning, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { pageTitle } from "@/components/layout/pageTitle";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/detect">) =>
  pageTitle(params, (d) => d.detect.title);

// Anyone may use the checkers. Saving results, feedback and reports need a login.
export default async function DetectPage({ params }: PageProps<"/[locale]/detect">) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.detect;
  const { user } = await getCurrentUser();
  const base = `/${locale}`;

  return (
    <PageContainer className="space-y-10 py-10">
      <div className="max-w-3xl">
        <h1 className="mb-2 text-3xl sm:text-4xl">{t.title}</h1>
        <p className="text-xl text-muted">{t.intro}</p>
      </div>

      <Alert variant="error" title={dict.common.riskTitle}>
        {dict.common.riskText}
      </Alert>

      <ul className="grid gap-6 md:grid-cols-2">
        <li>
          <Card className="group flex h-full flex-col overflow-hidden p-0 transition-shadow hover:shadow-card-hover">
            <div className="relative aspect-video w-full overflow-hidden border-b border-line bg-navy-50">
              <Image
                src="/images/scam-alert-sms.jpg"
                alt={t.messageCardTitle}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <MessageSquareWarning aria-hidden="true" className="mb-3 h-10 w-10 text-teal-700" />
              <CardTitle>{t.messageCardTitle}</CardTitle>
              <p className="mb-4 flex-1 text-muted">{t.messageCardText}</p>
              <div>
                <ButtonLink href={`${base}/detect/message`} size="lg">
                  {t.openScanner}
                </ButtonLink>
              </div>
            </div>
          </Card>
        </li>
        <li>
          <Card className="group flex h-full flex-col overflow-hidden p-0 transition-shadow hover:shadow-card-hover">
            <div className="relative aspect-video w-full overflow-hidden border-b border-line bg-navy-50">
              <Image
                src="/images/phishing-url-shield.jpg"
                alt={t.urlCardTitle}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <Link2 aria-hidden="true" className="mb-3 h-10 w-10 text-teal-700" />
              <CardTitle>{t.urlCardTitle}</CardTitle>
              <p className="mb-4 flex-1 text-muted">{t.urlCardText}</p>
              <div>
                <ButtonLink href={`${base}/detect/url`} size="lg">
                  {t.openScanner}
                </ButtonLink>
              </div>
            </div>
          </Card>
        </li>
      </ul>

      <section aria-labelledby="how" className="max-w-3xl">
        <h2 id="how" className="mb-3 text-2xl">
          {t.howTitle}
        </h2>
        <ol className="list-decimal space-y-2 pl-6 text-lg">
          {t.howItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>

      <div className="grid max-w-4xl gap-5 md:grid-cols-2">
        <Alert variant="warning" title={t.limitsTitle}>
          {t.limitsText}
        </Alert>
        <Alert variant="info" title={t.privacyTitle}>
          {t.privacyText}
        </Alert>
      </div>

      <ul className="flex flex-wrap gap-x-8 gap-y-2">
        <li>
          <Link
            href={`${base}/learn`}
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-700 underline"
          >
            <BookOpen aria-hidden="true" className="h-5 w-5" />
            {t.learnCardTitle}
          </Link>
        </li>
        <li>
          <Link
            href={
              user ? `${base}/report` : `${base}/login?next=${encodeURIComponent(`${base}/report`)}`
            }
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-700 underline"
          >
            <FileWarning aria-hidden="true" className="h-5 w-5" />
            {t.reportCardTitle}
          </Link>
        </li>
        {user && (
          <li>
            <Link
              href={`${base}/detect/history`}
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-700 underline"
            >
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
              {t.historyLink}
            </Link>
          </li>
        )}
      </ul>
    </PageContainer>
  );
}
