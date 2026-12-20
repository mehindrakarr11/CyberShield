import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/ForgotForm";
import { loadLocale } from "@/lib/i18n/server";

export default async function ForgotPasswordPage({
  params,
}: PageProps<"/[locale]/forgot-password">) {
  const { locale, dict } = await loadLocale(params);
  return (
    <AuthShell title={dict.auth.forgotTitle} notConfigured={dict.auth.notConfigured}>
      <ForgotForm locale={locale} auth={dict.auth} errors={dict.errors} />
    </AuthShell>
  );
}
