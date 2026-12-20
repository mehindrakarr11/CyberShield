import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { loadLocale } from "@/lib/i18n/server";

export default async function LoginPage({ params, searchParams }: PageProps<"/[locale]/login">) {
  const { locale, dict } = await loadLocale(params);
  const { next } = await searchParams;
  // Only same-site paths are accepted (the Server Action checks again).
  const nextPath =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : `/${locale}/dashboard`;

  return (
    <AuthShell
      title={dict.auth.loginTitle}
      notConfigured={dict.auth.notConfigured}
      footer={
        <>
          {dict.auth.noAccount}{" "}
          <Link href={`/${locale}/register`} className="font-semibold text-teal-700 underline">
            {dict.nav.register}
          </Link>
        </>
      }
    >
      <LoginForm locale={locale} next={nextPath} auth={dict.auth} errors={dict.errors} />
    </AuthShell>
  );
}
