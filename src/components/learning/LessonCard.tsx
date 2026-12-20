import { CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card, CardTitle } from "@/components/ui/Card";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import type { LessonSummary } from "@/types/content";

/** One lesson in a list: title, summary, level, reading time and a "completed" tick. */
export function LessonCard({
  lesson,
  href,
  locale,
  dict,
  completed,
  topic,
}: {
  lesson: LessonSummary;
  href: string;
  locale: Locale;
  dict: Dictionary;
  completed: boolean;
  /** topic name, shown in search results */
  topic?: string;
}) {
  return (
    <Card className="relative transition-colors focus-within:border-teal-700 hover:border-teal-700">
      {topic && <p className="mb-1 text-sm font-semibold text-muted">{topic}</p>}
      <CardTitle>
        <Link
          href={href}
          className="after:absolute after:inset-0 after:content-[''] hover:underline"
        >
          {t(lesson.title, locale)}
        </Link>
      </CardTitle>
      <p className="mb-3 text-muted">{t(lesson.summary, locale)}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="teal">{dict.learn[lesson.difficulty]}</Badge>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
          <Clock aria-hidden="true" className="h-4 w-4" />
          {format(dict.learn.minutes, { minutes: lesson.estimated_minutes })}
        </span>
        {completed && (
          <Badge variant="success">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              {dict.learn.completed}
            </span>
          </Badge>
        )}
      </div>
    </Card>
  );
}
