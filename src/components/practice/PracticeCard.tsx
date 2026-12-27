import { CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardTitle } from "@/components/ui/Card";

/** One scenario or quiz in a list. The whole card is one big link. */
export function PracticeCard({
  href,
  title,
  text,
  facts,
  doneLabel,
  extra,
}: {
  href: string;
  title: string;
  text: string;
  /** short facts such as "3 min" or "Questions: 5" */
  facts: string[];
  /** shown as a green "done" badge when set */
  doneLabel?: string;
  extra?: ReactNode;
}) {
  return (
    <Card className="relative h-full transition-all duration-200 focus-within:border-teal-700 hover:-translate-y-0.5 hover:border-teal-600/60 hover:shadow-card-hover">
      <CardTitle>
        <Link
          href={href}
          className="after:absolute after:inset-0 after:content-[''] hover:underline"
        >
          {title}
        </Link>
      </CardTitle>
      <p className="mb-3 text-muted">{text}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-muted">
        {facts.map((fact, i) => (
          <span key={i} className="inline-flex items-center gap-1">
            {i === 0 && <Clock aria-hidden="true" className="h-4 w-4" />}
            {fact}
          </span>
        ))}
        {doneLabel && (
          <Badge variant="success">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              {doneLabel}
            </span>
          </Badge>
        )}
      </div>
      {extra && <div className="mt-3">{extra}</div>}
    </Card>
  );
}
