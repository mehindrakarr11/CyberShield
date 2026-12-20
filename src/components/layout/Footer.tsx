import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { PageContainer } from "@/components/ui/PageContainer";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const linkClass =
    "inline-flex min-h-11 items-center font-semibold text-white underline hover:text-teal-100";
  return (
    <footer className="mt-16 bg-navy-950 py-8 text-white print:hidden">
      <PageContainer className="space-y-4">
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
        <p className="text-teal-100">{f.educationalNote}</p>
        <p className="text-teal-100">{f.contentNote}</p>
      </PageContainer>
    </footer>
  );
}
