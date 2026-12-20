import { ChevronRight } from "lucide-react";
import Link from "next/link";

export interface Crumb {
  label: string;
  href?: string;
}

/** "You are here" trail. The last item is the current page. */
export function Breadcrumbs({ label, items }: { label: string; items: Crumb[] }) {
  return (
    <nav aria-label={label} className="mb-4 print:hidden">
      <ol className="flex flex-wrap items-center gap-x-1 text-base">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className="font-semibold text-navy-950"
                >
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight aria-hidden="true" className="h-4 w-4 text-muted" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
