"use client";

import Link from "next/link";
import { useState } from "react";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { saveLessonAction } from "@/lib/actions/admin-records";
import { missingByLanguage } from "@/lib/admin/completeness";
import { slugify } from "@/lib/admin/slug";
import type { Audience, Language, LessonDraft } from "@/lib/admin/types";
import { CheckField, MarkdownField } from "./fields";
import { LanguageTabs } from "./LanguageTabs";
import { ErrorSummary, PublishFields, Section, type EditText } from "./parts";
import { SaveBar } from "./SaveBar";
import { TranslatableField } from "./TranslatableField";
import { useSave } from "./useSave";

export interface Option {
  value: string;
  label: string;
}

/** Create or edit a lesson: details, Markdown text with preview, and publishing. */
export function LessonEditor({
  initial,
  categories,
  t,
  locale,
  justSaved,
}: {
  initial: LessonDraft;
  categories: Option[];
  t: EditText;
  locale: string;
  justSaved: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [lang, setLang] = useState<Language>("en");
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const { errors, saved, pending, summaryRef, submit, clearSaved } = useSave<LessonDraft>({
    save: saveLessonAction,
    editHref: (id) => `/${locale}/admin/lessons/${id}`,
    justSaved,
  });
  const update = (patch: Partial<LessonDraft>) => {
    clearSaved();
    setDraft((d) => ({ ...d, ...patch }));
  };
  const labels = {
    englishReference: t.englishReference,
    fieldMissing: t.fieldMissing,
    optional: t.optional,
    englishRequired: t.englishRequired,
  };
  const toggleAudience = (value: Audience, on: boolean) =>
    update({
      audience: on ? [...draft.audience, value] : draft.audience.filter((a) => a !== value),
    });
  const audiences: { value: Audience; label: string }[] = [
    { value: "student", label: t.audienceStudent },
    { value: "senior", label: t.audienceSenior },
    { value: "general", label: t.audienceGeneral },
  ];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit(draft);
      }}
      className="space-y-6"
      noValidate
    >
      <LanguageTabs
        lang={lang}
        onChange={setLang}
        missing={missingByLanguage([
          { text: draft.title },
          { text: draft.summary },
          { text: draft.body },
          { text: draft.takeaways, optional: true },
        ])}
        labels={t}
      />

      <Section id="details" title={t.detailsTitle}>
        <TranslatableField
          id="lesson-title"
          label={t.fieldTitle}
          value={draft.title}
          lang={lang}
          labels={labels}
          onChange={(title) =>
            update({ title, ...(slugTouched ? {} : { slug: slugify(title.en) }) })
          }
        />
        <TranslatableField
          id="lesson-summary"
          label={t.fieldSummary}
          value={draft.summary}
          lang={lang}
          labels={labels}
          multiline
          onChange={(summary) => update({ summary })}
        />
        <SelectField
          label={t.fieldTopic}
          value={draft.categoryId}
          onChange={(e) => update({ categoryId: e.target.value })}
          options={[{ value: "", label: "-" }, ...categories]}
        />
        <TextField
          label={t.fieldSlug}
          hint={t.slugHint}
          value={draft.slug}
          onChange={(e) => {
            setSlugTouched(true);
            update({ slug: e.target.value });
          }}
          maxLength={100}
          autoCapitalize="none"
          spellCheck={false}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField
            label={t.fieldLevel}
            value={draft.difficulty}
            onChange={(e) => update({ difficulty: e.target.value as LessonDraft["difficulty"] })}
            options={[
              { value: "beginner", label: t.levelBeginner },
              { value: "intermediate", label: t.levelIntermediate },
            ]}
          />
          <TextField
            label={t.fieldMinutes}
            type="number"
            inputMode="numeric"
            min={1}
            max={120}
            value={draft.minutes}
            onChange={(e) => update({ minutes: Number(e.target.value) })}
          />
          <TextField
            label={t.fieldOrder}
            hint={t.orderHint}
            type="number"
            inputMode="numeric"
            value={draft.sortOrder}
            onChange={(e) => update({ sortOrder: Number(e.target.value) })}
          />
        </div>
        <fieldset className="space-y-1">
          <legend className="font-semibold text-navy-950">{t.fieldAudience}</legend>
          {audiences.map((a) => (
            <CheckField
              key={a.value}
              label={a.label}
              checked={draft.audience.includes(a.value)}
              onChange={(on) => toggleAudience(a.value, on)}
            />
          ))}
        </fieldset>
      </Section>

      <Section id="text" title={t.fieldBody}>
        <MarkdownField
          id="lesson-body"
          label={t.fieldBody}
          value={draft.body}
          lang={lang}
          onChange={(body) => update({ body })}
          t={t}
          rows={16}
        />
        <MarkdownField
          id="lesson-takeaways"
          label={t.fieldTakeaways}
          value={draft.takeaways}
          lang={lang}
          onChange={(takeaways) => update({ takeaways })}
          optional
          rows={5}
          t={t}
        />
      </Section>

      <Section id="publish" title={t.publishTitle}>
        <PublishFields values={draft} onChange={update} t={t} />
        <p className="text-sm text-muted">{t.archiveHint}</p>
      </Section>

      <ErrorSummary errors={errors} t={t} summaryRef={summaryRef} />
      <SaveBar t={t} pending={pending} saved={saved} backHref={`/${locale}/admin/lessons`} />
      {draft.id && (
        <p>
          <Link
            href={`/${locale}/admin/lessons/${draft.id}/preview`}
            className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
          >
            {t.previewAsLearner}
          </Link>
        </p>
      )}
    </form>
  );
}
