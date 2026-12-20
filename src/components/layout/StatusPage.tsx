"use client";

import { SearchX, TriangleAlert } from "lucide-react";
import { usePathname } from "next/navigation";
import { ButtonLink, Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { defaultLocale, splitLocale } from "@/lib/i18n/config";
import { statusMessages } from "@/lib/i18n/error-messages";

/** Friendly 404 and error screens (requirement FR-GEN-03). Never shows technical details. */
export function StatusPage({
  kind,
  onRetry,
}: {
  kind: "notFound" | "error";
  onRetry?: () => void;
}) {
  const locale = splitLocale(usePathname() ?? "").locale ?? defaultLocale;
  const m = statusMessages[locale];

  return (
    <PageContainer className="max-w-2xl py-16">
      <EmptyState
        icon={kind === "notFound" ? SearchX : TriangleAlert}
        title={kind === "notFound" ? m.notFoundTitle : m.errorTitle}
      >
        {kind === "notFound" ? m.notFoundText : m.errorText}
      </EmptyState>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {kind === "error" && onRetry && <Button onClick={onRetry}>{m.tryAgain}</Button>}
        <ButtonLink href={`/${locale}`} variant={kind === "error" ? "outline" : "primary"}>
          {m.home}
        </ButtonLink>
      </div>
    </PageContainer>
  );
}
