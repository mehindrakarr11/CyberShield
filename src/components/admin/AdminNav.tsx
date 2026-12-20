"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface AdminNavItem {
  href: string;
  label: string;
}

/** Side menu of the admin area (a row of buttons on phones, a column on larger screens). */
export function AdminNav({ items, label }: { items: AdminNavItem[]; label: string }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
        {items.map((item, index) => {
          // "Overview" is the first item and matches only its own address
          const active =
            index === 0
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  "flex min-h-11 items-center rounded-lg px-4 font-semibold " +
                  (active
                    ? "bg-navy-950 text-white"
                    : "bg-white text-navy-950 ring-1 ring-line hover:bg-navy-100")
                }
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
