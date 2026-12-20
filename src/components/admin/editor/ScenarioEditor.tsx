"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { saveScenarioAction } from "@/lib/actions/admin-content";
import { missingByLanguage, scenarioFields } from "@/lib/admin/completeness";
import { newChoice, newStep } from "@/lib/admin/defaults";
import { moveItem, removeAt, replaceAt } from "@/lib/admin/list";
import { slugify } from "@/lib/admin/slug";
import type { Language, ScenarioDraft, StepDraft } from "@/lib/admin/types";
import { format } from "@/lib/i18n/format";
import type { Channel, Difficulty } from "@/types/content";
import { LanguageTabs } from "./LanguageTabs";
import {
  DetailsFields,
  ErrorSummary,
  ItemHeader,
  PublishFields,
  Section,
  type EditText,
} from "./parts";
import type { Option } from "./QuizEditor";
import { SaveBar } from "./SaveBar";
import { TranslatableField } from "./TranslatableField";
import { useSave } from "./useSave";

/** Create or edit a whole scenario: details, publishing, steps and their choices. */
export function ScenarioEditor({
  initial,
  categories,
  lessons,
  t,
  channelLabels,
  levelLabels,
  locale,
  justSaved,
}: {
  initial: ScenarioDraft;
  categories: Option[];
  lessons: (Option & { categoryId: string })[];
  t: EditText;
  channelLabels: Record<Channel, string>;
  levelLabels: Record<Difficulty, string>;
  locale: string;
  justSaved: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [lang, setLang] = useState<Language>("en");
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const { errors, saved, pending, summaryRef, submit, clearSaved } = useSave<ScenarioDraft>({
    save: saveScenarioAction,
    editHref: (id) => `/${locale}/admin/scenarios/${id}`,
    justSaved,
  });

  const update = (patch: Partial<ScenarioDraft>) => {
    clearSaved();
    setDraft((d) => ({ ...d, ...patch }));
  };
  const updateStep = (index: number, patch: Partial<StepDraft>) =>
    update({ steps: replaceAt(draft.steps, index, { ...draft.steps[index], ...patch }) });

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
        missing={missingByLanguage(scenarioFields(draft))}
        labels={t}
      />

      <Alert variant="warning">{t.fictionReminder}</Alert>

      <Section id="details" title={t.detailsTitle}>
        <TranslatableField
          id="sc-title"
          label={t.fieldTitle}
          value={draft.title}
          lang={lang}
          labels={labels}
          onChange={(title) =>
            update({ title, ...(slugTouched ? {} : { slug: slugify(title.en) }) })
          }
        />
        <TranslatableField
          id="sc-intro"
          label={t.fieldIntro}
          value={draft.intro}
          lang={lang}
          labels={labels}
          multiline
          onChange={(intro) => update({ intro })}
        />
        <DetailsFields
          values={draft}
          categories={categories}
          lessons={lessons}
          t={t}
          onChange={(patch) => {
            if (patch.slug !== undefined) setSlugTouched(true);
            update(patch);
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={t.fieldLevel}
            value={draft.difficulty}
            onChange={(e) => update({ difficulty: e.target.value as Difficulty })}
            options={[
              { value: "beginner", label: levelLabels.beginner },
              { value: "intermediate", label: levelLabels.intermediate },
            ]}
          />
          <TextField
            label={t.fieldMinutes}
            type="number"
            inputMode="numeric"
            min={1}
            max={60}
            value={draft.minutes}
            onChange={(e) => update({ minutes: Number(e.target.value) })}
          />
        </div>
      </Section>

      <Section id="publish" title={t.publishTitle}>
        <PublishFields values={draft} onChange={update} t={t} />
      </Section>

      <section aria-labelledby="steps" className="space-y-4">
        <h2 id="steps" className="text-2xl">
          {t.stepsTitle}
        </h2>
        <ol className="space-y-5">
          {draft.steps.map((step, si) => (
            <li key={step.id}>
              <Card>
                <ItemHeader
                  title={format(t.stepN, { n: si + 1 })}
                  index={si}
                  count={draft.steps.length}
                  onMove={(delta) => update({ steps: moveItem(draft.steps, si, delta) })}
                  onRemove={() => update({ steps: removeAt(draft.steps, si) })}
                  removeLabel={t.removeStep}
                  moveUpLabel={t.moveUp}
                  moveDownLabel={t.moveDown}
                  canRemove={draft.steps.length > 1}
                />
                <div className="space-y-4">
                  <SelectField
                    label={t.fieldChannel}
                    value={step.channel}
                    onChange={(e) => updateStep(si, { channel: e.target.value as Channel })}
                    options={(Object.keys(channelLabels) as Channel[]).map((c) => ({
                      value: c,
                      label: channelLabels[c],
                    }))}
                  />
                  <TranslatableField
                    id={`sender-${step.id}`}
                    label={t.fieldSender}
                    value={step.sender}
                    lang={lang}
                    labels={labels}
                    optional
                    onChange={(sender) => updateStep(si, { sender })}
                  />
                  <TranslatableField
                    id={`sit-${step.id}`}
                    label={t.fieldSituation}
                    value={step.situation}
                    lang={lang}
                    labels={labels}
                    multiline
                    onChange={(situation) => updateStep(si, { situation })}
                  />
                  <ol className="space-y-3">
                    {step.choices.map((choice, ci) => (
                      <li key={choice.id} className="rounded-lg border border-line p-3">
                        <ItemHeader
                          title={format(t.choiceN, { n: ci + 1 })}
                          index={ci}
                          count={step.choices.length}
                          onMove={(delta) =>
                            updateStep(si, { choices: moveItem(step.choices, ci, delta) })
                          }
                          onRemove={() => updateStep(si, { choices: removeAt(step.choices, ci) })}
                          removeLabel={t.removeChoice}
                          moveUpLabel={t.moveUp}
                          moveDownLabel={t.moveDown}
                          canRemove={step.choices.length > 2}
                        />
                        <div className="space-y-3">
                          <TranslatableField
                            id={`ct-${choice.id}`}
                            label={t.fieldChoice}
                            value={choice.text}
                            lang={lang}
                            labels={labels}
                            onChange={(text) =>
                              updateStep(si, {
                                choices: replaceAt(step.choices, ci, { ...choice, text }),
                              })
                            }
                          />
                          <TranslatableField
                            id={`cf-${choice.id}`}
                            label={t.fieldFeedback}
                            value={choice.feedback}
                            lang={lang}
                            labels={labels}
                            multiline
                            onChange={(feedback) =>
                              updateStep(si, {
                                choices: replaceAt(step.choices, ci, { ...choice, feedback }),
                              })
                            }
                          />
                          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                            <input
                              type="checkbox"
                              checked={choice.safe}
                              onChange={(e) =>
                                updateStep(si, {
                                  choices: replaceAt(step.choices, ci, {
                                    ...choice,
                                    safe: e.target.checked,
                                  }),
                                })
                              }
                              className="h-5 w-5 accent-teal-700"
                            />
                            {t.safeChoice}
                          </label>
                        </div>
                      </li>
                    ))}
                  </ol>
                  {step.choices.length < 4 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => updateStep(si, { choices: [...step.choices, newChoice()] })}
                    >
                      <Plus aria-hidden="true" className="h-5 w-5" />
                      {t.addChoice}
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ol>
        <Button
          type="button"
          variant="secondary"
          onClick={() => update({ steps: [...draft.steps, newStep()] })}
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
          {t.addStep}
        </Button>
      </section>

      <ErrorSummary errors={errors} t={t} summaryRef={summaryRef} />
      <SaveBar t={t} pending={pending} saved={saved} backHref={`/${locale}/admin/scenarios`} />
    </form>
  );
}
