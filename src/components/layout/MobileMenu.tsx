"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

/** The phone menu. The button says "Menu" in words (not just an icon) and closes after you pick a page. */
export function MobileMenu({
  label,
  closeLabel,
  children,
}: {
  label: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const open = openOnPath === pathname; // opened on a different page = closed

  const Icon = open ? X : Menu;
  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpenOnPath(open ? null : pathname)}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-white/80 bg-white/10 px-4 font-semibold text-white transition-colors hover:border-white hover:bg-white/15"
      >
        <Icon aria-hidden="true" className="h-5 w-5" />
        {open ? closeLabel : label}
      </button>
      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full z-20 space-y-4 border-t border-white/10 bg-navy-950 px-4 pb-6 pt-3 shadow-xl"
        >
          {children}
        </div>
      )}
    </div>
  );
}
