import type { TranslatedText } from "@/lib/i18n/localized";

// The database function admin_analytics() (migration 006) returns one JSON object.
// This turns it into a safe, typed shape: anything missing becomes 0 or an empty list,
// so a page never crashes on an unexpected value.

export interface Analytics {
  learners: number;
  lessonsCompleted: number;
  scenariosCompleted: number;
  quizAttempts: number;
  publishedLessons: number;
  publishedResources: number;
  pendingReview: { lessons: number; scenarios: number; quizzes: number; resources: number };
  signups: { week: string; count: number }[];
  completions: { name: TranslatedText; count: number }[];
  quizScores: { title: TranslatedText; average: number; attempts: number }[];
  mostMissed: { question: TranslatedText; quiz: TranslatedText; wrong: number; answers: number }[];
}

const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : 0;
};
const obj = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.map(obj) : []);
const text = (v: unknown): TranslatedText => {
  const o = obj(v);
  const out: TranslatedText = { en: typeof o.en === "string" ? o.en : "" };
  if (typeof o.kn === "string") out.kn = o.kn;
  if (typeof o.hi === "string") out.hi = o.hi;
  return out;
};

export function parseAnalytics(raw: unknown): Analytics {
  const r = obj(raw);
  const pending = obj(r.pending_review);
  return {
    learners: num(r.learners),
    lessonsCompleted: num(r.lessons_completed),
    scenariosCompleted: num(r.scenarios_completed),
    quizAttempts: num(r.quiz_attempts),
    publishedLessons: num(r.published_lessons),
    publishedResources: num(r.published_resources),
    pendingReview: {
      lessons: num(pending.lessons),
      scenarios: num(pending.scenarios),
      quizzes: num(pending.quizzes),
      resources: num(pending.resources),
    },
    signups: list(r.signups).map((w) => ({ week: String(w.week ?? ""), count: num(w.count) })),
    completions: list(r.completions).map((c) => ({ name: text(c.name), count: num(c.count) })),
    quizScores: list(r.quiz_scores).map((q) => ({
      title: text(q.title),
      average: num(q.average),
      attempts: num(q.attempts),
    })),
    mostMissed: list(r.most_missed).map((m) => ({
      question: text(m.question),
      quiz: text(m.quiz),
      wrong: num(m.wrong),
      answers: num(m.answers),
    })),
  };
}

/** "3 of 4 answers wrong" as a whole percentage. */
export const wrongPercent = (wrong: number, answers: number): number =>
  answers > 0 ? Math.round((wrong / answers) * 100) : 0;
