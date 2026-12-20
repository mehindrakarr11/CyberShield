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
    <Card className="h-full">
      <Icon aria-hidden="true" className="mb-2 h-8 w-8 text-teal-700" />
      <p className="text-4xl font-bold text-navy-950">
        {value}
        {of && <span className="ml-2 text-xl font-semibold text-muted">{of}</span>}
      </p>
      <p className="text-muted">{label}</p>
    </Card>
  );
}
