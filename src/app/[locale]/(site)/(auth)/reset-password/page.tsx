import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/ResetForm";
import { loadLocale } from "@/lib/i18n/server";

export default async function ResetPasswordPage({ params }: PageProps<"/[locale]/reset-password">) {
  const { locale, dict } = await loadLocale(params);
  return (
    <AuthShell title={dict.auth.resetTitle} notConfigured={dict.auth.notConfigured}>
      <ResetForm locale={locale} auth={dict.auth} errors={dict.errors} />
    </AuthShell>
  );
}
