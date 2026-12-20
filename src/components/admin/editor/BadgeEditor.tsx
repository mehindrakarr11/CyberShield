"use client";

import { useState } from "react";
import { badgeIconNames } from "@/components/achievements/badgeIcons";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { saveBadgeAction } from "@/lib/actions/admin-records";
import { missingByLanguage } from "@/lib/admin/completeness";
import type { BadgeDraft, Language, RuleType } from "@/lib/admin/types";
import { CheckField } from "./fields";
import { LanguageTabs } from "./LanguageTabs";
import { ErrorSummary, Section, type EditText } from "./parts";
import { SaveBar } from "./SaveBar";
import { TranslatableField } from "./TranslatableField";
import { useSave } from "./useSave";

/** Create or edit a badge and the rule that earns it. Badges are hidden, never deleted. */
export function BadgeEditor({
  initial,
  categories,
  t,
  locale,
  justSaved,
}: {
  initial: BadgeDraft;
  categories: { value: string; label: string }[];
  t: EditText;
  locale: string;
  justSaved: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [lang, setLang] = useState<Language>("en");
  const { errors, saved, pending, summaryRef, submit, clearSaved } = useSave<BadgeDraft>({
    save: saveBadgeAction,
    editHref: (id) => `/${locale}/admin/badges/${id}`,
    justSaved,
  });
  const update = (patch: Partial<BadgeDraft>) => {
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
          id="badge-name"
          label={t.fieldName}
          value={draft.name}
          lang={lang}
          labels={labels}
          onChange={(name) => update({ name })}
        />
        <TranslatableField
          id="badge-description"
          label={t.fieldDescription}
          value={draft.description}
          lang={lang}
          labels={labels}
          multiline
          onChange={(description) => update({ description })}
        />
        <TextField
          label={t.fieldCode}
          hint={t.codeHint}
          value={draft.code}
          onChange={(e) => update({ code: e.target.value })}
          readOnly={!!draft.id}
          maxLength={40}
          autoCapitalize="none"
          spellCheck={false}
        />
        <SelectField
          label={t.fieldIcon}
          value={draft.icon}
          onChange={(e) => update({ icon: e.target.value })}
          options={[
            { value: "", label: "-" },
            ...badgeIconNames.map((k) => ({ value: k, label: k })),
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
      <Section id="rule" title={t.fieldRuleType}>
        <SelectField
          label={t.fieldRuleType}
          value={draft.ruleType}
          onChange={(e) => update({ ruleType: e.target.value as RuleType })}
          options={[
            { value: "lessons_completed", label: t.ruleLessons },
            { value: "scenarios_completed", label: t.ruleScenarios },
            { value: "quizzes_passed", label: t.ruleQuizzes },
            { value: "category_completed", label: t.ruleCategory },
            { value: "perfect_quiz", label: t.rulePerfect },
          ]}
        />
        {draft.ruleType === "category_completed" ? (
          <SelectField
            label={t.fieldRuleTopic}
            value={draft.categoryId}
            onChange={(e) => update({ categoryId: e.target.value })}
            options={[{ value: "", label: "-" }, ...categories]}
          />
        ) : (
          <TextField
            label={t.fieldRuleValue}
            type="number"
            inputMode="numeric"
            min={1}
            max={1000}
            value={draft.ruleValue}
            onChange={(e) => update({ ruleValue: Number(e.target.value) })}
          />
        )}
      </Section>
      <ErrorSummary errors={errors} t={t} summaryRef={summaryRef} />
      <SaveBar t={t} pending={pending} saved={saved} backHref={`/${locale}/admin/badges`} />
    </form>
  );
}
