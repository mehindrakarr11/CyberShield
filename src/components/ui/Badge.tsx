import type { ReactNode } from "react";

const styles = {
  neutral: "bg-navy-100 text-navy-950",
  teal: "bg-teal-100 text-teal-800",
  success: "bg-success-bg text-success-fg",
  warning: "bg-warning-bg text-warning-fg",
  danger: "bg-danger-bg text-danger-fg",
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
