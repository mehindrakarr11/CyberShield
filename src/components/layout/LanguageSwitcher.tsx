"use client";

import { Languages } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeNames, switchLocalePath, type Locale } from "@/lib/i18n/config";

/**
 * Three always-visible choices instead of a hidden dropdown (simpler for senior citizens).
 * Each language is written in its own script. The page stays the same; only the language changes.
 */
export function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex items-center gap-1">
      <Languages aria-hidden="true" className="hidden h-5 w-5 text-teal-100 2xl:block" />
      <ul className="flex items-center">
        {locales.map((l) => (
          <li key={l}>
            <Link
              href={switchLocalePath(pathname, l)}
              lang={l}
              hrefLang={l}
              aria-current={l === current ? "true" : undefined}
              className={
                "flex min-h-11 items-center rounded-md px-3 font-semibold " +
                (l === current ? "bg-white text-navy-950" : "text-white hover:bg-navy-800")
              }
            >
              {localeNames[l]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
