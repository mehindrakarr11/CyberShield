import type { ReactNode } from "react";
import { PageContainer } from "@/components/ui/PageContainer";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { AdminNav } from "./AdminNav";

export const adminSections = [
  "categories",
  "lessons",
  "scenarios",
  "quizzes",
  "resources",
  "badges",
] as const;
export type AdminSection = (typeof adminSections)[number];

export function AdminShell({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: ReactNode;
}) {
  const a = dict.admin;
  const base = `/${locale}/admin`;
  const items = [
    { href: base, label: a.overview },
    ...adminSections.map((s) => ({ href: `${base}/${s}`, label: a[s] })),
    { href: `${base}/reports`, label: a.scamReports },
    { href: `${base}/readiness`, label: a.readiness },
    { href: `${base}/users`, label: a.users },
  ];
  return (
    <PageContainer className="py-8">
      <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <AdminNav items={items} label={a.menu} />
        <div className="min-w-0">{children}</div>
      </div>
    </PageContainer>
  );
}
