import { pageTitle } from "@/components/layout/pageTitle";
import { Alert } from "@/components/ui/Alert";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/privacy">) =>
  pageTitle(params, (d) => d.privacy.title);

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { dict } = await loadLocale(params);
  const p = dict.privacy;
  const section = "mb-8";

  return (
    <PageContainer className="py-10">
      <div className="mx-auto max-w-3xl text-lg">
        <h1 className="mb-2 text-3xl sm:text-4xl">{p.title}</h1>
        <p className="mb-8 text-xl">{p.intro}</p>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{p.collectTitle}</h2>
          <ul className="list-disc space-y-1 pl-6">
            {p.collectItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{p.neverTitle}</h2>
          <p>{p.neverText}</p>
        </section>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{p.useTitle}</h2>
          <p>{p.useText}</p>
        </section>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{p.whereTitle}</h2>
          <p>{p.whereText}</p>
        </section>

        <section className={section}>
          <h2 className="mb-2 text-2xl">{p.yourTitle}</h2>
          <p>{p.yourText}</p>
        </section>

        <Alert variant="info" title={p.noteTitle}>
          {p.noteText}
        </Alert>
      </div>
    </PageContainer>
  );
}
