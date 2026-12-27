import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

/** One big number with a label, for example "3 of 8 · Lessons completed". */
export function StatCard({
  icon: Icon,
  label,
  value,
  of,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  /** e.g. "of 8" (already translated) */
  of?: string;
}) {
  return (
    <Card className="h-full transition-shadow hover:shadow-card-hover">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-700/15">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </div>
      <p className="text-4xl font-bold tracking-tight text-navy-950">
        {value}
        {of && <span className="ml-2 text-lg font-semibold text-muted">{of}</span>}
      </p>
      <p className="mt-0.5 font-medium text-muted">{label}</p>
    </Card>
  );
}
