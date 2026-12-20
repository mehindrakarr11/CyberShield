import { CheckCircle2, CircleAlert } from "lucide-react";
import type { Language } from "@/lib/admin/types";
import { localeNames, locales } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";

/**
 * One switch for the WHOLE editor: pick the language you are writing in, and every
 * field shows that language. Each tab says whether the language is complete.
 * Sticky, so it stays visible while scrolling a long quiz.
 */
export function LanguageTabs({
  lang,
  onChange,
  missing,
  labels,
}: {
  lang: Language;
  onChange: (lang: Language) => void;
  missing: Record<Language, number>;
  labels: { editingLanguage: string; langComplete: string; langMissing: string };
}) {
  return (
    <div className="sticky top-0 z-10 -mx-1 border-b border-line bg-navy-50 px-1 py-3">
      <div role="group" aria-label={labels.editingLanguage}>
        <p className="mb-2 text-sm font-semibold text-muted">{labels.editingLanguage}</p>
        <div className="flex flex-wrap gap-2">
          {locales.map((l) => {
            const active = lang === l;
            const done = missing[l] === 0;
            return (
              <button
                key={l}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(l)}
                className={
                  "flex min-h-11 items-center gap-2 rounded-lg border-2 px-4 font-semibold " +
                  (active
                    ? "border-navy-950 bg-navy-950 text-white"
                    : "border-line-strong bg-white text-navy-950 hover:bg-navy-100")
                }
              >
                {localeNames[l]}
                <span
                  className={
                    "flex items-center gap-1 text-sm font-normal " +
                    (active ? "text-white" : done ? "text-success-fg" : "text-warning-fg")
                  }
                >
                  {done ? (
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <CircleAlert aria-hidden="true" className="h-4 w-4" />
                  )}
                  {done ? labels.langComplete : format(labels.langMissing, { count: missing[l] })}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
