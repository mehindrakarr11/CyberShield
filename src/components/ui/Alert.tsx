import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "info" | "success" | "warning" | "error";

// Colour is never the only signal: every alert also has an icon and text (NFR-ACC-01).
const styles: Record<Variant, { box: string; Icon: typeof Info }> = {
  info: {
    box: "border-navy-100 border-l-navy-800 bg-navy-100/80 text-navy-950",
    Icon: Info,
  },
  success: {
    box: "border-success-line border-l-success-fg bg-success-bg text-success-fg",
    Icon: CheckCircle2,
  },
  warning: {
    box: "border-warning-line border-l-warning-fg bg-warning-bg text-warning-fg",
    Icon: AlertTriangle,
  },
  error: {
    box: "border-danger-line border-l-danger-fg bg-danger-bg text-danger-fg",
    Icon: XCircle,
  },
};

export function Alert({
  variant = "info",
  title,
  children,
}: {
  variant?: Variant;
  title?: string;
  children: ReactNode;
}) {
  const { box, Icon } = styles[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex gap-3 rounded-xl border border-l-4 p-4 shadow-xs ${box}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" />
      <div>
        {title && <p className="font-bold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
