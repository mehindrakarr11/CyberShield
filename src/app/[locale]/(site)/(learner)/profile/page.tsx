import { NotConfigured } from "@/components/layout/NotConfigured";
import { pageTitle } from "@/components/layout/pageTitle";
import { PasswordChangeForm } from "@/components/profile/PasswordChangeForm";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export const generateMetadata = ({ params }: PageProps<"/[locale]/profile">) =>
  pageTitle(params, (d) => d.profile.title);

export default async function ProfilePage({
  params,
  searchParams,
}: PageProps<"/[locale]/profile">) {
  const { locale, dict } = await loadLocale(params);
  const { saved } = await searchParams;
  const { profile } = await getCurrentUser();

  if (!profile) return <NotConfigured message={dict.errors.unknown} />;

  return (
    <PageContainer className="py-10">
      <div className="mx-auto max-w-xl space-y-8">
        <h1 className="text-3xl">{dict.profile.title}</h1>
        <Card>
          <h2 className="mb-4 text-2xl">{dict.profile.detailsTitle}</h2>
          <ProfileForm
            locale={locale}
            profile={profile as Profile}
            saved={saved === "1"}
            dict={dict}
          />
        </Card>
        <Card>
          <h2 className="mb-4 text-2xl">{dict.profile.passwordTitle}</h2>
          <PasswordChangeForm locale={locale} dict={dict} />
        </Card>
      </div>
    </PageContainer>
  );
}
