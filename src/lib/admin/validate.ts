import { isValidSlug } from "./slug";
import type { ErrorItem, QuizDraft, ScenarioDraft, Text3 } from "./types";

// The rules from requirement FR-ADM-09, checked on the server before anything is saved
// (the editor shows the same list, so mistakes are explained in plain words).
// The database re-checks the important ones, so these are a friendly first line of defence.

const blank = (value: string) => value.trim() === "";
const otherLanguagesFilled = (t: Text3) => !blank(t.kn) || !blank(t.hi);

/** An optional text may be left empty, but not written in Kannada/Hindi without English. */
export function checkOptional(t: Text3, items: ErrorItem[], at?: string) {
  if (blank(t.en) && otherLanguagesFilled(t)) items.push({ code: "needEnglishFirst", at });
}

function checkCommon(
  d: {
    slug: string;
    categoryId: string;
    title: Text3;
    status: string;
    reviewedBy: string;
    reviewedOn: string;
  },
  items: ErrorItem[],
) {
  if (blank(d.title.en)) items.push({ code: "needTitle" });
  if (!isValidSlug(d.slug)) items.push({ code: "needSlug" });
  if (!d.categoryId) items.push({ code: "needTopic" });
  if (d.status === "published" && (blank(d.reviewedBy) || blank(d.reviewedOn))) {
    items.push({ code: "needReview" });
  }
}

export function validateQuiz(d: QuizDraft): ErrorItem[] {
  const items: ErrorItem[] = [];
  checkCommon(d, items);
  checkOptional(d.description, items);
  if (!Number.isInteger(d.passPercentage) || d.passPercentage < 1 || d.passPercentage > 100) {
    items.push({ code: "badPassMark" });
  }
  if (d.questions.length === 0) items.push({ code: "needQuestion" });

  d.questions.forEach((q, qi) => {
    const at = `q${qi + 1}`;
    if (blank(q.text.en)) items.push({ code: "needQuestionText", at });
    if (blank(q.explanation.en)) items.push({ code: "needExplanation", at });
    if (q.options.length < 2 || q.options.length > 6) items.push({ code: "needOptions", at });
    q.options.forEach((o, oi) => {
      if (blank(o.text.en)) items.push({ code: "needOptionText", at: `${at}.o${oi + 1}` });
    });
    if (q.options.filter((o) => o.correct).length !== 1) items.push({ code: "needOneCorrect", at });
  });
  return items;
}

export function validateScenario(d: ScenarioDraft): ErrorItem[] {
  const items: ErrorItem[] = [];
  checkCommon(d, items);
  if (blank(d.intro.en)) items.push({ code: "needIntro" });
  if (!Number.isInteger(d.minutes) || d.minutes < 1 || d.minutes > 60)
    items.push({ code: "badMinutes" });
  if (d.steps.length === 0) items.push({ code: "needStep" });

  d.steps.forEach((s, si) => {
    const at = `s${si + 1}`;
    if (blank(s.situation.en)) items.push({ code: "needSituation", at });
    checkOptional(s.sender, items, at);
    if (s.choices.length < 2 || s.choices.length > 4) items.push({ code: "needChoices", at });
    s.choices.forEach((c, ci) => {
      const cat = `${at}.c${ci + 1}`;
      if (blank(c.text.en)) items.push({ code: "needChoiceText", at: cat });
      if (blank(c.feedback.en)) items.push({ code: "needFeedback", at: cat });
    });
    if (!s.choices.some((c) => c.safe)) items.push({ code: "needSafeChoice", at });
  });
  return items;
}
