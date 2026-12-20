import { LifeBuoy } from "lucide-react";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { loadLocale } from "@/lib/i18n/server";
import { filterResources, parseResourceFilters } from "@/lib/learn/filter";
import { getPublishedResources } from "@/lib/queries/content";
import { getCurrentUser } from "@/lib/supabase/server";

export const generateMetadata = ({ params }: PageProps<"/[locale]/resources">) =>
  pageTitle(params, (d) => d.resources.title);

export default async function ResourcesPage({
  params,
  searchParams,
}: PageProps<"/[locale]/resources">) {
  const { locale, dict } = await loadLocale(params);
  const filters = parseResourceFilters(await searchParams);
  const filtering = !!(filters.q || filters.type);
  const r = dict.resources;

  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;

  const all = await getPublishedResources(supabase);
  const featured = all.filter((x) => x.is_featured);
  const shown = filterResources(all, filters, locale);

  return (
    <PageContainer className="py-10">
      <h1 className="mb-2 text-3xl">{r.title}</h1>
      <p className="mb-8 text-lg text-muted">{r.intro}</p>

      {/* The most urgent information comes first: where to report fraud */}
      {featured.length > 0 && (
        <section
          aria-labelledby="report"
          className="mb-12 rounded-xl border-2 border-teal-700 bg-teal-50 p-5 sm:p-6"
        >
          <h2 id="report" className="mb-2 text-2xl">
            {r.reportTitle}
          </h2>
          <p className="mb-5 text-lg">{r.reportIntro}</p>
          <ul className="grid gap-5 md:grid-cols-2">
            {featured.map((resource) => (
              <li key={resource.id}>
                <ResourceCard resource={resource} locale={locale} dict={dict} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="all">
        <h2 id="all" className="mb-4 text-2xl">
          {r.allTitle}
        </h2>

        <form
          method="get"
          action={`/${locale}/resources`}
          role="search"
          className="mb-6 space-y-4 rounded-xl border border-line bg-white p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label={r.searchLabel}
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              maxLength={100}
            />
            <SelectField
              label={r.typeLabel}
              name="type"
              defaultValue={filters.type ?? ""}
              options={[
                { value: "", label: r.typeAll },
                { value: "helpline", label: r.typeHelpline },
                { value: "official_portal", label: r.typeOfficialPortal },
                { value: "guide", label: r.typeGuide },
                { value: "organisation", label: r.typeOrganisation },
              ]}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit">{r.searchButton}</Button>
            {filtering && (
              <ButtonLink href={`/${locale}/resources`} variant="outline">
                {r.clearFilters}
              </ButtonLink>
            )}
          </div>
        </form>

        {shown.length === 0 ? (
          <EmptyState icon={LifeBuoy} title={all.length === 0 ? r.noneYet : r.empty} />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {shown.map((resource) => (
              <li key={resource.id}>
                <ResourceCard resource={resource} locale={locale} dict={dict} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-10">
        <Alert variant="info">{r.disclaimer}</Alert>
      </div>
    </PageContainer>
  );
}
