import { Construction } from "lucide-react";
import { EmptyState } from "./EmptyState";
import { PageContainer } from "./PageContainer";

/** Temporary page for sections that are built in a later phase (see DEVELOPMENT_ROADMAP.md). */
export function PlaceholderPage({ title, message }: { title: string; message: string }) {
  return (
    <PageContainer className="py-10">
      <h1 className="mb-6 text-3xl">{title}</h1>
      <EmptyState icon={Construction} title={title}>
        {message}
      </EmptyState>
    </PageContainer>
  );
}
