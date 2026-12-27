import type { ReactNode } from "react";

const styles = {
  neutral: "bg-navy-100 text-navy-950 ring-1 ring-inset ring-navy-950/10",
  teal: "bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-700/20",
  success: "bg-success-bg text-success-fg ring-1 ring-inset ring-success-fg/20",
  warning: "bg-warning-bg text-warning-fg ring-1 ring-inset ring-warning-fg/20",
  danger: "bg-danger-bg text-danger-fg ring-1 ring-inset ring-danger-fg/20",
} as const;

export function Badge({
  variant = "neutral",
  children,
}: {
  variant?: keyof typeof styles;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
