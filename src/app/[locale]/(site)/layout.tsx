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
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
