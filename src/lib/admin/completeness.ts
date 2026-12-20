import type { Language, QuizDraft, ScenarioDraft, Text3 } from "./types";

// "How much of this item is translated?" Used by the language tabs in the editors.

export interface FieldRef {
  text: Text3;
  /** optional fields (such as a quiz description) only count once English has been written */
  optional?: boolean;
}

export function quizFields(d: QuizDraft): FieldRef[] {
  return [
    { text: d.title },
    { text: d.description, optional: true },
    ...d.questions.flatMap((q) => [
      { text: q.text },
      { text: q.explanation },
      ...q.options.map((o) => ({ text: o.text })),
    ]),
  ];
}

export function scenarioFields(d: ScenarioDraft): FieldRef[] {
  return [
    { text: d.title },
    { text: d.intro },
    ...d.steps.flatMap((s) => [
      { text: s.sender, optional: true },
      { text: s.situation },
      ...s.choices.flatMap((c) => [{ text: c.text }, { text: c.feedback }]),
    ]),
  ];
}

const blank = (s: string) => s.trim() === "";

/** How many fields still need text, per language. 0 = that language is complete. */
export function missingByLanguage(fields: FieldRef[]): Record<Language, number> {
  const missing: Record<Language, number> = { en: 0, kn: 0, hi: 0 };
  for (const { text, optional } of fields) {
    for (const lang of ["en", "kn", "hi"] as const) {
      if (optional ? !blank(text.en) && blank(text[lang]) : blank(text[lang])) missing[lang]++;
    }
  }
  return missing;
}
