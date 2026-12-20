import type { QuizDraft, ScenarioDraft, Text3 } from "./types";

// Turn the editor's draft into the JSON that the save_quiz / save_scenario database
// functions expect (see supabase/migrations/005_admin_save_functions.sql).

/** {"en": "...", "kn": "...", "hi": ""} -> {"en": "...", "kn": "..."}: empty languages are left out. */
export function toTranslated(t: Text3): Record<string, string> {
  const out: Record<string, string> = {};
  for (const lang of ["en", "kn", "hi"] as const) {
    const value = t[lang].trim();
    if (value) out[lang] = value;
  }
  return out;
}

/** Same, but null when nothing is written (for optional fields). */
export function toOptionalTranslated(t: Text3): Record<string, string> | null {
  const out = toTranslated(t);
  return Object.keys(out).length ? out : null;
}

const common = (d: QuizDraft | ScenarioDraft) => ({
  id: d.id ?? null,
  category_id: d.categoryId,
  lesson_id: d.lessonId || null,
  slug: d.slug.trim(),
  title: toTranslated(d.title),
  status: d.status,
  reviewed_by: d.reviewedBy.trim() || null,
  reviewed_on: d.reviewedOn || null,
});

export function quizPayload(d: QuizDraft) {
  return {
    ...common(d),
    description: toOptionalTranslated(d.description),
    pass_percentage: d.passPercentage,
    questions: d.questions.map((q) => ({
      id: q.id,
      question_text: toTranslated(q.text),
      explanation: toTranslated(q.explanation),
      options: q.options.map((o) => ({
        id: o.id,
        option_text: toTranslated(o.text),
        is_correct: o.correct,
      })),
    })),
  };
}

export function scenarioPayload(d: ScenarioDraft) {
  return {
    ...common(d),
    intro: toTranslated(d.intro),
    difficulty: d.difficulty,
    estimated_minutes: d.minutes,
    steps: d.steps.map((s) => ({
      channel: s.channel,
      sender_label: toOptionalTranslated(s.sender),
      situation: toTranslated(s.situation),
      choices: s.choices.map((c) => ({
        choice_text: toTranslated(c.text),
        feedback: toTranslated(c.feedback),
        is_safe: c.safe,
      })),
    })),
  };
}
