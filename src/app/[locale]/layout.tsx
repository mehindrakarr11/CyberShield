import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari, Noto_Sans_Kannada } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SplashScreen } from "@/components/layout/SplashScreen";
import "../globals.css";

// One font per script. The browser downloads a script's font only when a page uses it.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const kannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  variable: "--font-kannada",
  display: "swap",
  preload: false,
});
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: {
      default: `${dict.site.name} · ${dict.site.tagline}`,
      template: `%s | ${dict.site.name}`,
    },
    description: dict.home.heroText,
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${kannada.variable} ${devanagari.variable}`}
      // the script below may add data-text-size before React starts
      suppressHydrationWarning
    >
      <head>
        {/* Apply the visitor's saved text size before the first paint (no flash of small text). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=localStorage.getItem('cs-text-size');if(s==='large'||s==='xlarge')document.documentElement.dataset.textSize=s}catch(e){}",
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <SplashScreen
          siteName={dict.site.name}
          tagline={dict.site.tagline}
          loadingLabel={dict.common.loading}
        />
        <a
          href="#main"
          className="sr-only z-50 print:hidden rounded-md bg-white px-4 py-3 font-bold text-navy-950 focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
        >
          {dict.common.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
