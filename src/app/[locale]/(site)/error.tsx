"use client";

import { StatusPage } from "@/components/layout/StatusPage";

// Next.js passes `retry` (re-load the page content) to error boundaries.
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <StatusPage kind="error" onRetry={retry} />;
}
