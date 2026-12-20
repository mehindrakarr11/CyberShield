"use client";

import dynamic from "next/dynamic";

// The chart library is large, so it is fetched only when this component is shown,
// and only in the browser (requirement: chart code loaded only on pages that use it).
export const ScoreChartLazy = dynamic(() => import("./ScoreChart"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full animate-none rounded-lg bg-navy-100" aria-hidden="true" />
  ),
});
