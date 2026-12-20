import { redirect } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

// Every page in this folder needs a logged-in user (the proxy also checks this).
// If Supabase is not configured we show a message instead of the page, so a missing
// setting can never leave a protected page open.
export default async function LearnerLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase, user } = await getCurrentUser();

  if (!supabase) {
    return (
      <PageContainer className="py-10">
        <Alert variant="warning">{dict.auth.notConfigured}</Alert>
      </PageContainer>
    );
  }
  if (!user) redirect(`/${locale}/login`);

  return <>{children}</>;
}
