import { pageTitle } from "@/components/layout/pageTitle";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/about">) =>
  pageTitle(params, (d) => d.about.title);

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale, dict } = await loadLocale(params);
  const a = dict.about;
  const section = "mb-8";

  return (
    <PageContainer className="py-10">
      <div className="mx-auto max-w-3xl text-lg">
        <h1 className="mb-4 text-3xl sm:text-4xl">{a.title}</h1>
        <p className="mb-8 text-xl">{a.intro}</p>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{a.howTitle}</h2>
          <p>{a.howText}</p>
        </section>

        <section className={section}>
          <Alert variant="warning" title={a.notTitle}>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {a.notItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Alert>
        </section>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{a.contentTitle}</h2>
          <p>{a.contentText}</p>
        </section>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{a.langTitle}</h2>
          <p>{a.langText}</p>
        </section>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{a.teamTitle}</h2>
          <p>{a.teamText}</p>
        </section>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href={`/${locale}/learn`}>{dict.home.startLearning}</ButtonLink>
          <ButtonLink href={`/${locale}/resources`} variant="outline">
            {dict.nav.resources}
          </ButtonLink>
        </div>
      </div>
    </PageContainer>
  );
}
