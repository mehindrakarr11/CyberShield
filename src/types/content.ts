import type { TranslatedText } from "@/lib/i18n/localized";

// Row shapes returned by our queries. They mirror DATABASE_DESIGN.md.
// (Once the Supabase CLI is set up, `npm run gen:types` can replace these with generated types.)

export type Difficulty = "beginner" | "intermediate";
export type Audience = "student" | "senior" | "general";
export type ResourceType = "helpline" | "official_portal" | "guide" | "organisation";

export interface Category {
  id: string;
  slug: string;
  name: TranslatedText;
  description: TranslatedText;
  icon: string | null;
  sort_order: number;
}

/** A lesson without its long body text: enough for lists, search and counts. */
export interface LessonSummary {
  id: string;
  category_id: string;
  slug: string;
  title: TranslatedText;
  summary: TranslatedText;
  difficulty: Difficulty;
  estimated_minutes: number;
  audience: Audience[];
  sort_order: number;
}

export interface Lesson extends LessonSummary {
  body: TranslatedText;
  key_takeaways: TranslatedText | null;
  reviewed_by: string | null;
  reviewed_on: string | null;
}

export interface Resource {
  id: string;
  type: ResourceType;
  name: TranslatedText;
  description: TranslatedText;
  phone: string | null;
  website_url: string | null;
  is_featured: boolean;
  last_verified_on: string;
  sort_order: number;
}

export interface RelatedItem {
  slug: string;
  title: TranslatedText;
}

// ---- Scenarios and quizzes (Phase 4) ------------------------------------

export type Channel = "sms" | "whatsapp" | "email" | "call" | "website" | "social" | "other";

export interface ScenarioSummary {
  id: string;
  category_id: string;
  lesson_id: string | null;
  slug: string;
  title: TranslatedText;
  intro: TranslatedText;
  difficulty: Difficulty;
  estimated_minutes: number;
}

export interface ScenarioChoice {
  id: string;
  choice_text: TranslatedText;
  feedback: TranslatedText;
  is_safe: boolean;
  sort_order: number;
}

export interface ScenarioStep {
  id: string;
  step_number: number;
  channel: Channel;
  sender_label: TranslatedText | null;
  situation: TranslatedText;
  choices: ScenarioChoice[];
}

export interface ScenarioWithSteps extends ScenarioSummary {
  steps: ScenarioStep[];
}

export interface QuizSummary {
  id: string;
  category_id: string;
  lesson_id: string | null;
  slug: string;
  title: TranslatedText;
  description: TranslatedText | null;
  pass_percentage: number;
  question_count: number;
}

/** An option as the learner sees it WHILE taking the quiz: no is_correct field. */
export interface QuizOptionPublic {
  id: string;
  option_text: TranslatedText;
}

export interface QuizQuestionPublic {
  id: string;
  question_text: TranslatedText;
  options: QuizOptionPublic[];
}

export interface QuizForTaking {
  id: string;
  slug: string;
  title: TranslatedText;
  description: TranslatedText | null;
  pass_percentage: number;
  questions: QuizQuestionPublic[];
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  percentage: number;
  passed: boolean;
  submitted_at: string;
}

export interface ReviewedQuestion {
  id: string;
  question_text: TranslatedText;
  explanation: TranslatedText;
  options: { id: string; option_text: TranslatedText; is_correct: boolean }[];
  selected_option_id: string | null;
}

export interface QuizResult {
  attempt: QuizAttempt;
  quiz: { slug: string; title: TranslatedText; pass_percentage: number };
  questions: ReviewedQuestion[];
}

export interface ScenarioAttempt {
  id: string;
  scenario_id: string;
  safe_choices: number;
  total_steps: number;
  completed_at: string;
}
