import type { HTMLAttributes } from "react";

/** Centres page content and keeps line lengths comfortable to read. */
export function PageContainer({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`} {...props} />
  );
}
