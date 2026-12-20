import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-xl border-2 border-dashed border-line-strong bg-white p-10 text-center">
      <Icon aria-hidden="true" className="mx-auto mb-3 h-10 w-10 text-teal-700" />
      <h2 className="mb-1 text-xl">{title}</h2>
      {children && <p className="text-muted">{children}</p>}
    </div>
  );
}
