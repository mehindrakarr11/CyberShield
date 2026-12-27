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
      <ul className="flex items-center rounded-xl bg-white/10 p-0.5 ring-1 ring-inset ring-white/15">
        {locales.map((l) => (
          <li key={l}>
            <Link
              href={switchLocalePath(pathname, l)}
              lang={l}
              hrefLang={l}
              aria-current={l === current ? "true" : undefined}
              className={
                "flex min-h-11 items-center rounded-lg px-3 font-semibold transition-colors " +
                (l === current
                  ? "bg-white text-navy-950 shadow-xs"
                  : "text-white/90 hover:bg-white/10 hover:text-white")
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
