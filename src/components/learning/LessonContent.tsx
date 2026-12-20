import { ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Markdown } from "@/components/ui/Markdown";
import { localeNames, type Locale } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/date";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { format } from "@/lib/i18n/format";
import { localized, type TranslatedText } from "@/lib/i18n/localized";

export interface LessonContentData {
  title: TranslatedText;
  body: TranslatedText;
  takeaways: TranslatedText | null;
  difficulty: "beginner" | "intermediate";
  minutes: number;
  reviewedBy: string | null;
  reviewedOn: string | null;
}

/**
 * The reading part of a lesson page: title, level, text, key takeaways and the reviewer line.
 * Used by the learner page and by the admin "Preview as learner" page, so both always match.
 */
export function LessonContent({
  lesson,
  locale,
  dict,
}: {
  lesson: LessonContentData;
  locale: Locale;
  dict: Dictionary;
}) {
  const title = localized(lesson.title, locale);
  const body = localized(lesson.body, locale);
  const takeaways = localized(lesson.takeaways, locale);
  const usedFallback = title.isFallback || body.isFallback;

  return (
    <>
      <h1 className="mb-3 text-3xl sm:text-4xl">{title.text}</h1>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Badge variant="teal">{dict.learn[lesson.difficulty]}</Badge>
        <span className="font-semibold text-muted">
          {format(dict.learn.minutes, { minutes: lesson.minutes })}
        </span>
      </div>

      {usedFallback && locale !== "en" && (
        <div className="mb-6">
          <Alert variant="info">
            {format(dict.common.fallbackNotice, { language: localeNames[locale] })}
          </Alert>
        </div>
      )}

      <article className="mb-8 text-lg">
        <Markdown>{body.text}</Markdown>
      </article>

      {takeaways.text && (
        <section
          aria-labelledby="takeaways"
          className="mb-8 rounded-xl border-2 border-teal-700 bg-teal-50 p-6 text-lg"
        >
          <h2 id="takeaways" className="mb-3 text-2xl">
            {dict.lesson.keyTakeaways}
          </h2>
          <Markdown>{takeaways.text}</Markdown>
        </section>
      )}

      {lesson.reviewedBy && lesson.reviewedOn && (
        <p className="mb-8 flex items-center gap-2 text-muted">
          <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-teal-700" />
          {format(dict.lesson.reviewedBy, {
            name: lesson.reviewedBy,
            date: formatDate(lesson.reviewedOn, locale),
          })}
        </p>
      )}
    </>
  );
}
