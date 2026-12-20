import { Button, ButtonLink } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { LessonFilters } from "@/lib/learn/filter";

/** Search box and filters. A plain GET form: it works without JavaScript and the result is a shareable link. */
export function LessonSearchForm({
  locale,
  dict,
  filters,
  active,
}: {
  locale: Locale;
  dict: Dictionary;
  filters: LessonFilters;
  active: boolean;
}) {
  const l = dict.learn;
  return (
    <form
      method="get"
      action={`/${locale}/learn`}
      role="search"
      className="space-y-4 rounded-xl border border-line bg-white p-5"
    >
      <TextField
        label={l.searchLabel}
        name="q"
        type="search"
        defaultValue={filters.q ?? ""}
        placeholder={l.searchPlaceholder}
        maxLength={100}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label={l.audienceLabel}
          name="audience"
          defaultValue={filters.audience ?? ""}
          options={[
            { value: "", label: l.audienceAll },
            { value: "student", label: l.audienceStudent },
            { value: "senior", label: l.audienceSenior },
            { value: "general", label: l.audienceGeneral },
          ]}
        />
        <SelectField
          label={l.difficultyLabel}
          name="difficulty"
          defaultValue={filters.difficulty ?? ""}
          options={[
            { value: "", label: l.difficultyAll },
            { value: "beginner", label: l.beginner },
            { value: "intermediate", label: l.intermediate },
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit">{l.searchButton}</Button>
        {active && (
          <ButtonLink href={`/${locale}/learn`} variant="outline">
            {l.clearFilters}
          </ButtonLink>
        )}
      </div>
    </form>
  );
}
