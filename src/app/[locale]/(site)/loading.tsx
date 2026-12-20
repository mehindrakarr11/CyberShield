"use client";

import { Loader } from "lucide-react";
import { usePathname } from "next/navigation";
import { PageContainer } from "@/components/ui/PageContainer";
import { defaultLocale, splitLocale } from "@/lib/i18n/config";
import { statusMessages } from "@/lib/i18n/error-messages";

// Shown while a page is loading (pages that read the database take a moment).
// No spinning animation on purpose: just a clear message, announced to screen readers.
export default function Loading() {
  const locale = splitLocale(usePathname() ?? "").locale ?? defaultLocale;
  return (
    <PageContainer className="py-16">
      <p role="status" className="flex items-center justify-center gap-3 text-xl text-muted">
        <Loader aria-hidden="true" className="h-6 w-6" />
        {statusMessages[locale].loading}
      </p>
    </PageContainer>
  );
}
