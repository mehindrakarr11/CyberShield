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
    <Card className="group relative h-full transition-all duration-200 focus-within:border-teal-700 hover:-translate-y-0.5 hover:border-teal-600/60 hover:shadow-card-hover">
      <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-700/15 transition-colors group-hover:bg-teal-700 group-hover:text-white">
        <CategoryIcon name={category.icon} className="h-6 w-6" />
      </span>
      <CardTitle>
        <Link
          href={`/${locale}/learn/${category.slug}`}
          className="after:absolute after:inset-0 after:content-[''] hover:underline"
        >
          {t(category.name, locale)}
        </Link>
      </CardTitle>
      <p className="mb-3 text-muted">{t(category.description, locale)}</p>
      <p className="mb-3 inline-flex items-center rounded-full bg-navy-50 px-3 py-0.5 text-sm font-semibold text-navy-950 ring-1 ring-inset ring-navy-950/10">
        {format(dict.learn.lessonsCount, { count: lessonCount })}
      </p>
      {progressPercent !== undefined && (
        <ProgressBar value={progressPercent} label={dict.learn.yourProgress} />
      )}
    </Card>
  );
}
