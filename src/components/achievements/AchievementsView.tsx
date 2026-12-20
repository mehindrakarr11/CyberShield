import { Lock, Medal } from "lucide-react";
import { BadgeIcon } from "@/components/achievements/BadgeIcon";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { formatDate } from "@/lib/i18n/date";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Badge as BadgeRow } from "@/lib/queries/progress";

/** The achievements screen. `earned` maps a badge id to the date it was earned. */
export function AchievementsView({
  badges,
  earned,
  locale,
  dict,
}: {
  badges: BadgeRow[];
  earned: ReadonlyMap<string, string>;
  locale: Locale;
  dict: Dictionary;
}) {
  const a = dict.achievements;
  const earnedCount = badges.filter((b) => earned.has(b.id)).length;

  return (
    <PageContainer className="py-10">
      <h1 className="mb-2 text-3xl">{a.title}</h1>
      <p className="mb-2 text-lg text-muted">{a.intro}</p>
      {badges.length > 0 && (
        <p className="mb-8 text-lg font-semibold text-navy-950">
          {format(a.summary, { earned: earnedCount, total: badges.length })}
        </p>
      )}

      {badges.length === 0 ? (
        <EmptyState icon={Medal} title={a.none} />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((badge) => {
            const awardedAt = earned.get(badge.id);
            return (
              <li key={badge.id}>
                {awardedAt ? (
                  <div className="h-full rounded-xl border-2 border-teal-700 bg-teal-50 p-5">
                    <span className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100">
                      <BadgeIcon name={badge.icon} className="h-9 w-9 text-teal-800" />
                    </span>
                    <h2 className="mb-1 text-xl">{t(badge.name, locale)}</h2>
                    <p className="mb-3">{t(badge.description, locale)}</p>
                    <Badge variant="success">{a.earned}</Badge>
                    <p className="mt-2 text-sm text-muted">
                      {format(a.earnedOn, { date: formatDate(awardedAt, locale) })}
                    </p>
                  </div>
                ) : (
                  <div className="h-full rounded-xl border-2 border-dashed border-line-strong bg-white p-5">
                    <span className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-navy-100">
                      <Lock aria-hidden="true" className="h-8 w-8 text-muted" />
                    </span>
                    <h2 className="mb-1 text-xl">{t(badge.name, locale)}</h2>
                    <p className="mb-3">
                      <span className="font-semibold">{a.howToEarn}</span>{" "}
                      {t(badge.description, locale)}
                    </p>
                    <Badge variant="neutral">{a.locked}</Badge>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}
