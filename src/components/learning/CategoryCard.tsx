import Link from "next/link";
import { Card, CardTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { format } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/localized";
import type { Category } from "@/types/content";
import { CategoryIcon } from "./CategoryIcon";

/** One topic on the Learning Centre page. The whole card is one big link. */
export function CategoryCard({
  category,
  locale,
  dict,
  lessonCount,
  progressPercent,
}: {
  category: Category;
  locale: Locale;
  dict: Dictionary;
  lessonCount: number;
  /** only for logged-in learners */
  progressPercent?: number;
}) {
  return (
    <Card className="relative h-full transition-colors focus-within:border-teal-700 hover:border-teal-700">
      <CategoryIcon name={category.icon} className="mb-3 h-10 w-10 text-teal-700" />
      <CardTitle>
        <Link
          href={`/${locale}/learn/${category.slug}`}
          className="after:absolute after:inset-0 after:content-[''] hover:underline"
        >
          {t(category.name, locale)}
        </Link>
      </CardTitle>
      <p className="mb-3 text-muted">{t(category.description, locale)}</p>
      <p className="mb-3 font-semibold text-navy-950">
        {format(dict.learn.lessonsCount, { count: lessonCount })}
      </p>
      {progressPercent !== undefined && (
        <ProgressBar value={progressPercent} label={dict.learn.yourProgress} />
      )}
    </Card>
  );
}
