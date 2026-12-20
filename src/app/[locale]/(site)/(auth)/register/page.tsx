import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { loadLocale } from "@/lib/i18n/server";

export default async function RegisterPage({ params }: PageProps<"/[locale]/register">) {
  const { locale, dict } = await loadLocale(params);
  return (
    <AuthShell
      title={dict.auth.registerTitle}
      notConfigured={dict.auth.notConfigured}
      footer={
        <>
          {dict.auth.hasAccount}{" "}
          <Link href={`/${locale}/login`} className="font-semibold text-teal-700 underline">
            {dict.nav.login}
          </Link>
        </>
      }
    >
      <RegisterForm locale={locale} auth={dict.auth} errors={dict.errors} />
    </AuthShell>
  );
}
