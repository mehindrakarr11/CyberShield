import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { PageContainer } from "@/components/ui/PageContainer";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const linkClass =
    "inline-flex min-h-11 items-center font-semibold text-white underline decoration-teal-200/60 hover:text-teal-100 hover:decoration-teal-100";
  return (
    <footer className="mt-16 border-t-4 border-teal-600 bg-gradient-to-b from-navy-900 to-navy-950 py-10 text-white print:hidden">
      <PageContainer className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 ring-1 ring-teal-200/35">
              <ShieldCheck aria-hidden="true" className="h-5 w-5 text-teal-100" />
            </span>
            {dict.site.name}
          </span>
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <Link className={linkClass} href={`/${locale}/about`}>
                {f.about}
              </Link>
            </li>
            <li>
              <Link className={linkClass} href={`/${locale}/resources`}>
                {f.resources}
              </Link>
            </li>
            <li>
              <Link className={linkClass} href={`/${locale}/privacy`}>
                {f.privacy}
              </Link>
            </li>
          </ul>
        </div>
        <div className="space-y-1.5 text-sm text-teal-100/95">
          <p>{f.educationalNote}</p>
          <p>{f.contentNote}</p>
        </div>
      </PageContainer>
    </footer>
  );
}
