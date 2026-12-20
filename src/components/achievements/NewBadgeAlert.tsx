import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { format } from "@/lib/i18n/format";

/** Short confirmation shown right after a badge is earned (FR-PROG-06). */
export function NewBadgeAlert({
  names,
  href,
  labels,
}: {
  /** badge names already in the visitor's language */
  names: string[];
  /** address of the Achievements page */
  href: string;
  labels: { newBadgeTitle: string; newBadgeName: string; viewAchievements: string };
}) {
  if (names.length === 0) return null;
  return (
    <Alert variant="success" title={labels.newBadgeTitle}>
      <ul className="mb-1 list-disc pl-5">
        {names.map((name) => (
          <li key={name} className="font-semibold">
            {format(labels.newBadgeName, { name })}
          </li>
        ))}
      </ul>
      <Link href={href} className="inline-flex min-h-11 items-center font-semibold underline">
        {labels.viewAchievements}
      </Link>
    </Alert>
  );
}
