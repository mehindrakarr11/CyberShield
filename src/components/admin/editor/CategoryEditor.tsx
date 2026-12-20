"use client";

import { useState } from "react";
import { categoryIcons } from "@/components/learning/categoryIcons";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { saveCategoryAction } from "@/lib/actions/admin-records";
import { missingByLanguage } from "@/lib/admin/completeness";
import { slugify } from "@/lib/admin/slug";
import type { CategoryDraft, Language } from "@/lib/admin/types";
import { CheckField } from "./fields";
import { LanguageTabs } from "./LanguageTabs";
import { ErrorSummary, Section, type EditText } from "./parts";
import { SaveBar } from "./SaveBar";
import { TranslatableField } from "./TranslatableField";
import { useSave } from "./useSave";

/** Create or edit a topic (category). Topics are hidden, never deleted. */
export function CategoryEditor({
  initial,
  t,
  locale,
  justSaved,
}: {
  initial: CategoryDraft;
  t: EditText;
  locale: string;
  justSaved: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [lang, setLang] = useState<Language>("en");
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const { errors, saved, pending, summaryRef, submit, clearSaved } = useSave<CategoryDraft>({
    save: saveCategoryAction,
    editHref: (id) => `/${locale}/admin/categories/${id}`,
    justSaved,
  });
  const update = (patch: Partial<CategoryDraft>) => {
    clearSaved();
    setDraft((d) => ({ ...d, ...patch }));
  };
  const labels = {
    englishReference: t.englishReference,
    fieldMissing: t.fieldMissing,
    optional: t.optional,
    englishRequired: t.englishRequired,
  };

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
        missing={missingByLanguage([{ text: draft.name }, { text: draft.description }])}
        labels={t}
      />
      <Section id="details" title={t.detailsTitle}>
        <TranslatableField
          id="cat-name"
          label={t.fieldName}
          value={draft.name}
          lang={lang}
          labels={labels}
          onChange={(name) => update({ name, ...(slugTouched ? {} : { slug: slugify(name.en) }) })}
        />
        <TranslatableField
          id="cat-description"
          label={t.fieldDescription}
          value={draft.description}
          lang={lang}
          labels={labels}
          multiline
          onChange={(description) => update({ description })}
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
        <SelectField
          label={t.fieldIcon}
          value={draft.icon}
          onChange={(e) => update({ icon: e.target.value })}
          options={[
            { value: "", label: "-" },
            ...Object.keys(categoryIcons).map((k) => ({ value: k, label: k })),
          ]}
        />
        <TextField
          label={t.fieldOrder}
          hint={t.orderHint}
          type="number"
          inputMode="numeric"
          value={draft.sortOrder}
          onChange={(e) => update({ sortOrder: Number(e.target.value) })}
        />
        <CheckField
          label={t.fieldActive}
          checked={draft.active}
          onChange={(active) => update({ active })}
        />
      </Section>
      <ErrorSummary errors={errors} t={t} summaryRef={summaryRef} />
      <SaveBar t={t} pending={pending} saved={saved} backHref={`/${locale}/admin/categories`} />
    </form>
  );
}
