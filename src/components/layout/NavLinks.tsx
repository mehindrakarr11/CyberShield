"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavItem {
  href: string;
  label: string;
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
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                "flex min-h-11 items-center rounded-md px-3 font-semibold text-white hover:bg-navy-800 " +
                (active ? "underline decoration-2 decoration-teal-100 underline-offset-8" : "")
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
