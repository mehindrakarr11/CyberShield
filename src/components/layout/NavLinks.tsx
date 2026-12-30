"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavItem {
  href: string;
  label: string;
  /** Mark only on this exact address. Needed for Home, which every other address starts with. */
  exact?: boolean;
}

/** A list of links. The page you are on is marked, so nobody gets lost. */
export function NavLinks({
  items,
  orientation,
}: {
  items: NavItem[];
  orientation: "row" | "column";
}) {
  const pathname = usePathname();
  return (
    <ul className={orientation === "row" ? "flex flex-wrap items-center gap-x-1" : "flex flex-col"}>
      {items.map((item) => {
        const active =
          pathname === item.href || (!item.exact && pathname.startsWith(item.href + "/"));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                "flex min-h-11 items-center rounded-lg px-3 font-semibold transition-colors " +
                (active
                  ? "bg-white/15 text-white ring-1 ring-inset ring-teal-200/40"
                  : "text-white/90 hover:bg-white/10 hover:text-white")
              }
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
