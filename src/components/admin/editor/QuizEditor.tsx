"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { saveQuizAction } from "@/lib/actions/admin-content";
import { quizFields, missingByLanguage } from "@/lib/admin/completeness";
import { newOption, newQuestion } from "@/lib/admin/defaults";
import { moveItem, removeAt, replaceAt } from "@/lib/admin/list";
import { slugify } from "@/lib/admin/slug";
import type { Language, QuestionDraft, QuizDraft } from "@/lib/admin/types";
import { format } from "@/lib/i18n/format";
import {
  DetailsFields,
  ErrorSummary,
  ItemHeader,
  PublishFields,
  Section,
  type EditText,
} from "./parts";
import { LanguageTabs } from "./LanguageTabs";
import { SaveBar } from "./SaveBar";
import { TranslatableField } from "./TranslatableField";
import { useSave } from "./useSave";

export interface Option {
  value: string;
  label: string;
}

/** Create or edit a whole quiz: details, publishing, questions and answer options. */
export function QuizEditor({
  initial,
  categories,
  lessons,
  t,
  locale,
  justSaved,
}: {
  initial: QuizDraft;
  categories: Option[];
  lessons: (Option & { categoryId: string })[];
  t: EditText;
  locale: string;
  justSaved: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [lang, setLang] = useState<Language>("en");
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const { errors, saved, pending, summaryRef, submit, clearSaved } = useSave<QuizDraft>({
    save: saveQuizAction,
    editHref: (id) => `/${locale}/admin/quizzes/${id}`,
    justSaved,
  });

  const update = (patch: Partial<QuizDraft>) => {
    clearSaved();
    setDraft((d) => ({ ...d, ...patch }));
  };
  const updateQuestion = (index: number, patch: Partial<QuestionDraft>) =>
    update({
      questions: replaceAt(draft.questions, index, { ...draft.questions[index], ...patch }),
    });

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
        missing={missingByLanguage(quizFields(draft))}
        labels={t}
      />

      <Section id="details" title={t.detailsTitle}>
        <TranslatableField
          id="quiz-title"
          label={t.fieldTitle}
          value={draft.title}
          lang={lang}
          labels={labels}
          onChange={(title) =>
            update({ title, ...(slugTouched ? {} : { slug: slugify(title.en) }) })
          }
        />
        <TranslatableField
          id="quiz-description"
          label={t.fieldDescription}
          value={draft.description}
          lang={lang}
          labels={labels}
          multiline
          optional
          onChange={(description) => update({ description })}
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
        <TextField
          label={t.fieldPassMark}
          type="number"
          inputMode="numeric"
          min={1}
          max={100}
          value={draft.passPercentage}
          onChange={(e) => update({ passPercentage: Number(e.target.value) })}
        />
      </Section>

      <Section id="publish" title={t.publishTitle}>
        <PublishFields values={draft} onChange={update} t={t} />
      </Section>

      <section aria-labelledby="questions" className="space-y-4">
        <h2 id="questions" className="text-2xl">
          {t.questionsTitle}
        </h2>
        <ol className="space-y-5">
          {draft.questions.map((question, qi) => (
            <li key={question.id}>
              <Card>
                <ItemHeader
                  title={format(t.questionN, { n: qi + 1 })}
                  index={qi}
                  count={draft.questions.length}
                  onMove={(delta) => update({ questions: moveItem(draft.questions, qi, delta) })}
                  onRemove={() => update({ questions: removeAt(draft.questions, qi) })}
                  removeLabel={t.removeQuestion}
                  moveUpLabel={t.moveUp}
                  moveDownLabel={t.moveDown}
                />
                <div className="space-y-4">
                  <TranslatableField
                    id={`q-${question.id}`}
                    label={t.fieldQuestion}
                    value={question.text}
                    lang={lang}
                    labels={labels}
                    multiline
                    onChange={(text) => updateQuestion(qi, { text })}
                  />
                  <fieldset className="space-y-3">
                    <legend className="sr-only">{t.correctOption}</legend>
                    {question.options.map((option, oi) => (
                      <div key={option.id} className="rounded-lg border border-line p-3">
                        <ItemHeader
                          title={format(t.optionN, { n: oi + 1 })}
                          index={oi}
                          count={question.options.length}
                          onMove={(delta) =>
                            updateQuestion(qi, { options: moveItem(question.options, oi, delta) })
                          }
                          onRemove={() =>
                            updateQuestion(qi, { options: removeAt(question.options, oi) })
                          }
                          removeLabel={t.removeOption}
                          moveUpLabel={t.moveUp}
                          moveDownLabel={t.moveDown}
                          canRemove={question.options.length > 2}
                        />
                        <TranslatableField
                          id={`o-${option.id}`}
                          label={format(t.optionN, { n: oi + 1 })}
                          value={option.text}
                          lang={lang}
                          labels={labels}
                          onChange={(text) =>
                            updateQuestion(qi, {
                              options: replaceAt(question.options, oi, { ...option, text }),
                            })
                          }
                        />
                        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                          <input
                            type="radio"
                            name={`correct-${question.id}`}
                            checked={option.correct}
                            onChange={() =>
                              updateQuestion(qi, {
                                options: question.options.map((o) => ({
                                  ...o,
                                  correct: o.id === option.id,
                                })),
                              })
                            }
                            className="h-5 w-5 accent-teal-700"
                          />
                          {t.correctOption}
                        </label>
                      </div>
                    ))}
                  </fieldset>
                  {question.options.length < 6 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        updateQuestion(qi, { options: [...question.options, newOption()] })
                      }
                    >
                      <Plus aria-hidden="true" className="h-5 w-5" />
                      {t.addOption}
                    </Button>
                  )}
                  <TranslatableField
                    id={`e-${question.id}`}
                    label={t.fieldExplanation}
                    value={question.explanation}
                    lang={lang}
                    labels={labels}
                    multiline
                    onChange={(explanation) => updateQuestion(qi, { explanation })}
                  />
                </div>
              </Card>
            </li>
          ))}
        </ol>
        <Button
          type="button"
          variant="secondary"
          onClick={() => update({ questions: [...draft.questions, newQuestion()] })}
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
          {t.addQuestion}
        </Button>
      </section>

      <ErrorSummary errors={errors} t={t} summaryRef={summaryRef} />
      <SaveBar t={t} pending={pending} saved={saved} backHref={`/${locale}/admin/quizzes`} />
    </form>
  );
}
