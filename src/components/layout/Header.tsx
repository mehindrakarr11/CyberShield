import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { buttonClasses } from "@/components/ui/Button";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { TextSizeControl } from "./TextSizeControl";
import { NavLinks, type NavItem } from "./NavLinks";

export interface HeaderUser {
  name: string;
  isAdmin: boolean;
}

/**
 * Top bar. Public visitors see 5 links; learners see 6 (never more than 6: NFR-USE-03).
 * Account links (achievements, profile, log out) sit in a small row to keep the main menu short.
 */
export function Header({
  locale,
  dict,
  user,
}: {
  locale: Locale;
  dict: Dictionary;
  user: HeaderUser | null;
}) {
  const n = dict.nav;
  const base = `/${locale}`;

  const mainItems: NavItem[] = user
    ? [
        { href: `${base}/dashboard`, label: n.dashboard },
        { href: `${base}/detect`, label: n.detect },
        { href: `${base}/learn`, label: n.learn },
        { href: `${base}/scenarios`, label: n.scenarios },
        { href: `${base}/quizzes`, label: n.quizzes },
        { href: `${base}/resources`, label: n.resources },
      ]
    : [
        { href: base, label: n.home },
        { href: `${base}/detect`, label: n.detect },
        { href: `${base}/learn`, label: n.learn },
        { href: `${base}/resources`, label: n.resources },
        { href: `${base}/about`, label: n.about },
      ];

  const accountItems: NavItem[] = user
    ? [
        { href: `${base}/progress`, label: n.progress },
        { href: `${base}/achievements`, label: n.achievements },
        { href: `${base}/report`, label: n.report },
        { href: `${base}/profile`, label: n.profile },
        ...(user.isAdmin ? [{ href: `${base}/admin`, label: n.admin }] : []),
      ]
    : [];

  const textSize = (
    <TextSizeControl
      label={dict.common.textSize}
      names={{
        normal: dict.common.textNormal,
        large: dict.common.textLarge,
        xlarge: dict.common.textXLarge,
      }}
    />
  );

  const accountActions = user ? (
    <form action={logoutAction}>
      <input type="hidden" name="locale" value={locale} />
      <button type="submit" className={buttonClasses("onDarkOutline")}>
        {n.logout}
      </button>
    </form>
  ) : (
    <div className="flex flex-wrap gap-2">
      <Link href={`${base}/login`} className={buttonClasses("onDarkOutline")}>
        {n.login}
      </Link>
      <Link href={`${base}/register`} className={buttonClasses("onDarkSolid")}>
        {n.register}
      </Link>
    </div>
  );

  return (
    <header className="relative border-b border-teal-500/25 bg-gradient-to-b from-navy-950 to-navy-900 text-white shadow-md print:hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href={user ? `${base}/dashboard` : base}
          className="flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-tight text-white transition-opacity hover:opacity-90"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 ring-1 ring-teal-200/35">
            <ShieldCheck aria-hidden="true" className="h-6 w-6 text-teal-100" />
          </span>
          {dict.site.name}
        </Link>

        {/* Desktop */}
        <nav aria-label={n.main} className="hidden md:block">
          <NavLinks items={mainItems} orientation="row" />
        </nav>
        <div className="ml-auto hidden items-center gap-3 md:flex">
          {textSize}
          <LanguageSwitcher current={locale} label={dict.common.language} />
          {accountActions}
        </div>

        {/* Phone */}
        <MobileMenu label={n.menu} closeLabel={n.close}>
          <nav aria-label={n.main}>
            <NavLinks items={[...mainItems, ...accountItems]} orientation="column" />
          </nav>
          {textSize}
          <LanguageSwitcher current={locale} label={dict.common.language} />
          {accountActions}
        </MobileMenu>
      </div>

      {/* Second row for learners: account links */}
      {user && (
        <div className="hidden border-t border-white/10 bg-navy-950/40 md:block">
          <div className="mx-auto flex w-full max-w-6xl justify-end px-4 py-1 sm:px-6 lg:px-8">
            <NavLinks items={accountItems} orientation="row" />
          </div>
        </div>
      )}
    </header>
  );
}
