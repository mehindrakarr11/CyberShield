import type { Channel, Difficulty } from "@/types/content";

// What the admin editors hold in the browser while someone is typing.
// Every translatable field has all three languages as plain strings ("" = not written yet).

export type Language = "en" | "kn" | "hi";
export type Text3 = Record<Language, string>;
export type Audience = "student" | "senior" | "general";
export type ResourceType = "helpline" | "official_portal" | "guide" | "organisation";
export type RuleType =
  | "lessons_completed"
  | "scenarios_completed"
  | "quizzes_passed"
  | "category_completed"
  | "perfect_quiz";
export type ContentStatus = "draft" | "pending_review" | "published" | "archived";

export const emptyText = (): Text3 => ({ en: "", kn: "", hi: "" });

/** Make a Text3 from a database value like {"en": "...", "kn": "..."}. */
export function toText3(value: unknown): Text3 {
  const v = (typeof value === "object" && value !== null ? value : {}) as Partial<
    Record<Language, unknown>
  >;
  const s = (x: unknown) => (typeof x === "string" ? x : "");
  return { en: s(v.en), kn: s(v.kn), hi: s(v.hi) };
}

interface Shared {
  /** missing while creating, set when editing */
  id?: string;
  categoryId: string;
  /** "" = no related lesson */
  lessonId: string;
  slug: string;
  title: Text3;
  status: ContentStatus;
  reviewedBy: string;
  /** yyyy-mm-dd or "" */
  reviewedOn: string;
}

export interface OptionDraft {
  id: string;
  text: Text3;
  correct: boolean;
}

export interface QuestionDraft {
  id: string;
  text: Text3;
  explanation: Text3;
  options: OptionDraft[];
}

export interface QuizDraft extends Shared {
  description: Text3;
  passPercentage: number;
  questions: QuestionDraft[];
}

export interface ChoiceDraft {
  id: string;
  text: Text3;
  feedback: Text3;
  safe: boolean;
}

export interface StepDraft {
  id: string;
  channel: Channel;
  sender: Text3;
  situation: Text3;
  choices: ChoiceDraft[];
}

export interface ScenarioDraft extends Shared {
  intro: Text3;
  difficulty: Difficulty;
  minutes: number;
  steps: StepDraft[];
}

/** One thing to fix. `at` says where: "q2", "q2.o3", "s1", "s1.c2". */
export interface ErrorItem {
  code: ErrorCode;
  at?: string;
}

export const errorCodes = [
  "needTitle",
  "needIntro",
  "needEnglishFirst",
  "needSlug",
  "needTopic",
  "badPassMark",
  "badMinutes",
  "needQuestion",
  "needQuestionText",
  "needExplanation",
  "needOptions",
  "needOptionText",
  "needOneCorrect",
  "needStep",
  "needSituation",
  "needChoices",
  "needChoiceText",
  "needFeedback",
  "needSafeChoice",
  "needReview",
  "slugTaken",
  "inUse",
  "needName",
  "needDescription",
  "needSummary",
  "needBody",
  "needContact",
  "badWebsite",
  "badRuleValue",
  "needRuleTopic",
  "needAudience",
  "badCode",
  "codeTaken",
  "badOrder",
  "badDate",
  "badLessonMinutes",
  "notAllowed",
  "invalid",
  "saveFailed",
] as const;
export type ErrorCode = (typeof errorCodes)[number];

export type SaveResult = { ok: true; id: string } | { ok: false; errors: ErrorItem[] };

// ---- Drafts of the simpler content types (topics, lessons, resources, badges) ----

interface Reviewable {
  status: ContentStatus;
  reviewedBy: string;
  /** yyyy-mm-dd or "" */
  reviewedOn: string;
}

export interface CategoryDraft {
  id?: string;
  slug: string;
  name: Text3;
  description: Text3;
  /** name of one of the icons in categoryIcons ("" = default) */
  icon: string;
  sortOrder: number;
  active: boolean;
}

export interface LessonDraft extends Reviewable {
  id?: string;
  categoryId: string;
  slug: string;
  title: Text3;
  summary: Text3;
  /** Markdown */
  body: Text3;
  /** Markdown, optional */
  takeaways: Text3;
  difficulty: "beginner" | "intermediate";
  minutes: number;
  audience: Audience[];
  sortOrder: number;
}

export interface ResourceDraft extends Reviewable {
  id?: string;
  type: ResourceType;
  name: Text3;
  description: Text3;
  phone: string;
  websiteUrl: string;
  featured: boolean;
  /** yyyy-mm-dd */
  verifiedOn: string;
  sortOrder: number;
}

export interface BadgeDraft {
  id?: string;
  code: string;
  name: Text3;
  description: Text3;
  icon: string;
  ruleType: RuleType;
  ruleValue: number;
  /** only used when ruleType is category_completed */
  categoryId: string;
  sortOrder: number;
  active: boolean;
}
