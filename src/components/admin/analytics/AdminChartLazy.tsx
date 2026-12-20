"use client";

import dynamic from "next/dynamic";

// The chart library is only downloaded when the admin overview is opened.
export const AdminChartLazy = dynamic(() => import("./AdminChart"), {
  ssr: false,
  loading: () => <div className="h-64 w-full rounded-lg bg-navy-100" aria-hidden="true" />,
});
