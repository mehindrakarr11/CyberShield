import {
  emptyText,
  type BadgeDraft,
  type CategoryDraft,
  type ChoiceDraft,
  type LessonDraft,
  type ResourceDraft,
  type OptionDraft,
  type QuestionDraft,
  type QuizDraft,
  type ScenarioDraft,
  type StepDraft,
} from "./types";

// Starting points for "New quiz" / "New scenario" and for the "Add ..." buttons.

const id = () => crypto.randomUUID();

export const newOption = (correct = false): OptionDraft => ({
  id: id(),
  text: emptyText(),
  correct,
});

export const newQuestion = (): QuestionDraft => ({
  id: id(),
  text: emptyText(),
  explanation: emptyText(),
  options: [newOption(true), newOption()],
});

export const newChoice = (safe = false): ChoiceDraft => ({
  id: id(),
  text: emptyText(),
  feedback: emptyText(),
  safe,
});

export const newStep = (): StepDraft => ({
  id: id(),
  channel: "sms",
  sender: emptyText(),
  situation: emptyText(),
  choices: [newChoice(), newChoice(true)],
});

const shared = {
  categoryId: "",
  lessonId: "",
  slug: "",
  title: emptyText(),
  status: "draft" as const,
  reviewedBy: "",
  reviewedOn: "",
};

export const newQuizDraft = (): QuizDraft => ({
  ...shared,
  description: emptyText(),
  passPercentage: 60,
  questions: [newQuestion()],
});

export const newScenarioDraft = (): ScenarioDraft => ({
  ...shared,
  intro: emptyText(),
  difficulty: "beginner",
  minutes: 3,
  steps: [newStep()],
});

// ---- topics, lessons, resources, badges ----

export const newCategoryDraft = (): CategoryDraft => ({
  slug: "",
  name: emptyText(),
  description: emptyText(),
  icon: "",
  sortOrder: 0,
  active: true,
});

export const newLessonDraft = (): LessonDraft => ({
  categoryId: "",
  slug: "",
  title: emptyText(),
  summary: emptyText(),
  body: emptyText(),
  takeaways: emptyText(),
  difficulty: "beginner",
  minutes: 5,
  audience: ["general"],
  sortOrder: 0,
  status: "draft",
  reviewedBy: "",
  reviewedOn: "",
});

export const newResourceDraft = (today: string): ResourceDraft => ({
  type: "helpline",
  name: emptyText(),
  description: emptyText(),
  phone: "",
  websiteUrl: "",
  featured: false,
  verifiedOn: today,
  sortOrder: 0,
  status: "draft",
  reviewedBy: "",
  reviewedOn: "",
});

export const newBadgeDraft = (): BadgeDraft => ({
  code: "",
  name: emptyText(),
  description: emptyText(),
  icon: "",
  ruleType: "lessons_completed",
  ruleValue: 1,
  categoryId: "",
  sortOrder: 0,
  active: true,
});
