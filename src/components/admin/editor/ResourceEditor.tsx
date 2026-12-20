"use client";

import { useState } from "react";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { saveResourceAction } from "@/lib/actions/admin-records";
import { missingByLanguage } from "@/lib/admin/completeness";
import type { Language, ResourceDraft, ResourceType } from "@/lib/admin/types";
import { CheckField } from "./fields";
import { LanguageTabs } from "./LanguageTabs";
import { ErrorSummary, PublishFields, Section, type EditText } from "./parts";
import { SaveBar } from "./SaveBar";
import { TranslatableField } from "./TranslatableField";
import { useSave } from "./useSave";

/** Create or edit a resource (helpline, official portal, guide, organisation). */
export function ResourceEditor({
  initial,
  t,
  locale,
  justSaved,
}: {
  initial: ResourceDraft;
  t: EditText;
  locale: string;
  justSaved: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [lang, setLang] = useState<Language>("en");
  const { errors, saved, pending, summaryRef, submit, clearSaved } = useSave<ResourceDraft>({
    save: saveResourceAction,
    editHref: (id) => `/${locale}/admin/resources/${id}`,
    justSaved,
  });
  const update = (patch: Partial<ResourceDraft>) => {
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
          id="res-name"
          label={t.fieldName}
          value={draft.name}
          lang={lang}
          labels={labels}
          onChange={(name) => update({ name })}
        />
        <TranslatableField
          id="res-description"
          label={t.fieldDescription}
          value={draft.description}
          lang={lang}
          labels={labels}
          multiline
          onChange={(description) => update({ description })}
        />
        <SelectField
          label={t.fieldType}
          value={draft.type}
          onChange={(e) => update({ type: e.target.value as ResourceType })}
          options={[
            { value: "helpline", label: t.typeHelpline },
            { value: "official_portal", label: t.typeOfficialPortal },
            { value: "guide", label: t.typeGuide },
            { value: "organisation", label: t.typeOrganisation },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label={t.fieldPhone}
            type="tel"
            value={draft.phone}
            onChange={(e) => update({ phone: e.target.value })}
            maxLength={40}
          />
          <TextField
            label={t.fieldWebsite}
            hint={t.websiteHint}
            type="url"
            value={draft.websiteUrl}
            onChange={(e) => update({ websiteUrl: e.target.value })}
            maxLength={500}
            autoCapitalize="none"
            spellCheck={false}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label={t.fieldVerifiedOn}
            type="date"
            value={draft.verifiedOn}
            onChange={(e) => update({ verifiedOn: e.target.value })}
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
        <CheckField
          label={t.fieldFeatured}
          checked={draft.featured}
          onChange={(featured) => update({ featured })}
        />
      </Section>
      <Section id="publish" title={t.publishTitle}>
        <PublishFields values={draft} onChange={update} t={t} />
        <p className="text-sm text-muted">{t.archiveHint}</p>
      </Section>
      <ErrorSummary errors={errors} t={t} summaryRef={summaryRef} />
      <SaveBar t={t} pending={pending} saved={saved} backHref={`/${locale}/admin/resources`} />
    </form>
  );
}
