import { ShieldAlert } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

// The visible frame of every page: header, main area and footer.
// It sits BELOW the root layout so that not-found.tsx and error.tsx (in this folder)
// can use it. The root layout (../layout.tsx) only provides <html> and <body>.
export default async function SiteLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale, dict } = await loadLocale(params);
  const { user, profile } = await getCurrentUser();
  const headerUser = user
    ? { name: profile?.full_name ?? "", isAdmin: profile?.role === "admin" }
    : null;

  return (
    <>
      <Header locale={locale} dict={dict} user={headerUser} />
      <div
        role="region"
        aria-label={dict.common.riskTitle}
        className="border-b border-red-900 bg-red-800 text-white shadow-xs print:hidden"
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-2.5 px-4 py-2 text-sm font-semibold sm:px-6 lg:px-8">
          <ShieldAlert aria-hidden="true" className="h-5 w-5 shrink-0 text-red-100" />
          <p className="text-center leading-snug">{dict.common.riskBanner}</p>
        </div>
      </div>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
