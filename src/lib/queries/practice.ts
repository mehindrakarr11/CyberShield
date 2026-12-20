import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  QuizAttempt,
  QuizForTaking,
  QuizResult,
  QuizSummary,
  ScenarioAttempt,
  ScenarioSummary,
  ScenarioWithSteps,
} from "@/types/content";

// Functions that READ scenarios, quizzes and the learner's own attempts.
// They run as the logged-in learner, so Row Level Security limits what comes back.

function check<T>(
  result: { data: T | null; error: { message: string } | null },
  what: string,
): T | null {
  if (result.error) throw new Error(`Could not load ${what}: ${result.error.message}`);
  return result.data;
}

const bySort = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

// ---- scenarios ----------------------------------------------------------

const SCENARIO_COLUMNS =
  "id, category_id, lesson_id, slug, title, intro, difficulty, estimated_minutes";

export async function getPublishedScenarios(supabase: SupabaseClient): Promise<ScenarioSummary[]> {
  const result = await supabase
    .from("scenarios")
    .select(SCENARIO_COLUMNS)
    .eq("status", "published")
    .order("created_at");
  return check(result, "scenarios") ?? [];
}

export async function getScenarioBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<ScenarioWithSteps | null> {
  const result = await supabase
    .from("scenarios")
    .select(
      `${SCENARIO_COLUMNS},
       scenario_steps ( id, step_number, channel, sender_label, situation,
         scenario_choices ( id, choice_text, feedback, is_safe, sort_order ) )`,
    )
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  const row = check(result, "the scenario");
  if (!row) return null;

  const { scenario_steps, ...scenario } = row as unknown as ScenarioSummary & {
    scenario_steps: (Omit<ScenarioWithSteps["steps"][number], "choices"> & {
      scenario_choices: ScenarioWithSteps["steps"][number]["choices"];
    })[];
  };
  const steps = [...scenario_steps]
    .sort((a, b) => a.step_number - b.step_number)
    .map(({ scenario_choices, ...step }) => ({
      ...step,
      choices: [...scenario_choices].sort(bySort),
    }));
  return { ...scenario, steps };
}

/** The learner's scenario attempts, newest first. */
export async function getScenarioAttempts(
  supabase: SupabaseClient,
  userId: string,
): Promise<ScenarioAttempt[]> {
  const result = await supabase
    .from("scenario_attempts")
    .select("id, scenario_id, safe_choices, total_steps, completed_at")
    .eq("user_id", userId)
    .order("completed_at", { ascending: false });
  return check(result, "your scenario results") ?? [];
}

// ---- quizzes ------------------------------------------------------------

export async function getPublishedQuizzes(supabase: SupabaseClient): Promise<QuizSummary[]> {
  const result = await supabase
    .from("quizzes")
    .select(
      "id, category_id, lesson_id, slug, title, description, pass_percentage, quiz_questions(count)",
    )
    .eq("status", "published")
    .order("created_at");
  const rows = (check(result, "quizzes") ?? []) as unknown as (Omit<
    QuizSummary,
    "question_count"
  > & {
    quiz_questions: { count: number }[];
  })[];
  return rows.map(({ quiz_questions, ...quiz }) => ({
    ...quiz,
    question_count: quiz_questions[0]?.count ?? 0,
  }));
}

/**
 * A quiz ready to be taken. NOTE: the `is_correct` column is deliberately NOT selected,
 * so the right answers are never sent to the browser while the quiz is open.
 */
export async function getQuizForTaking(
  supabase: SupabaseClient,
  slug: string,
): Promise<QuizForTaking | null> {
  const result = await supabase
    .from("quizzes")
    .select(
      `id, slug, title, description, pass_percentage,
       quiz_questions ( id, question_text, sort_order,
         quiz_options ( id, option_text, sort_order ) )`,
    )
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  const row = check(result, "the quiz");
  if (!row) return null;

  const { quiz_questions, ...quiz } = row as unknown as Omit<QuizForTaking, "questions"> & {
    quiz_questions: {
      id: string;
      question_text: QuizForTaking["questions"][number]["question_text"];
      sort_order: number;
      quiz_options: {
        id: string;
        option_text: QuizForTaking["questions"][number]["options"][number]["option_text"];
        sort_order: number;
      }[];
    }[];
  };
  const questions = [...quiz_questions].sort(bySort).map((q) => ({
    id: q.id,
    question_text: q.question_text,
    options: [...q.quiz_options]
      .sort(bySort)
      .map((o) => ({ id: o.id, option_text: o.option_text })),
  }));
  return { ...quiz, questions };
}

/** The learner's quiz attempts, newest first. */
export async function getQuizAttempts(
  supabase: SupabaseClient,
  userId: string,
): Promise<QuizAttempt[]> {
  const result = await supabase
    .from("quiz_attempts")
    .select("id, quiz_id, score, total_questions, percentage, passed, submitted_at")
    .eq("user_id", userId)
    .order("submitted_at", { ascending: false });
  return check(result, "your quiz results") ?? [];
}

/** One finished attempt with every question, the learner's answer, the right answer and the explanation. */
export async function getQuizResult(
  supabase: SupabaseClient,
  userId: string,
  attemptId: string,
): Promise<QuizResult | null> {
  const attemptResult = await supabase
    .from("quiz_attempts")
    .select("id, quiz_id, score, total_questions, percentage, passed, submitted_at")
    .eq("id", attemptId)
    .eq("user_id", userId) // admins can read all attempts, but this page only shows your own
    .maybeSingle();
  const attempt = check(attemptResult, "the result") as QuizAttempt | null;
  if (!attempt) return null;

  const [quizResult, answersResult] = await Promise.all([
    supabase
      .from("quizzes")
      .select("slug, title, pass_percentage")
      .eq("id", attempt.quiz_id)
      .maybeSingle(),
    supabase
      .from("quiz_attempt_answers")
      .select("question_id, selected_option_id")
      .eq("attempt_id", attempt.id),
  ]);
  const quiz = check(quizResult, "the quiz") as QuizResult["quiz"] | null;
  const answers = check(answersResult, "your answers") ?? [];
  if (!quiz) return null;

  const selectedByQuestion = new Map<string, string>(
    answers.map((a: { question_id: string; selected_option_id: string }) => [
      a.question_id,
      a.selected_option_id,
    ]),
  );

  const questionsResult = await supabase
    .from("quiz_questions")
    .select(
      `id, question_text, explanation, sort_order,
       quiz_options ( id, option_text, is_correct, sort_order )`,
    )
    .eq("quiz_id", attempt.quiz_id);
  const rows = (check(questionsResult, "the questions") ?? []) as unknown as {
    id: string;
    question_text: QuizResult["questions"][number]["question_text"];
    explanation: QuizResult["questions"][number]["explanation"];
    sort_order: number;
    quiz_options: (QuizResult["questions"][number]["options"][number] & { sort_order: number })[];
  }[];

  const questions = rows
    .filter((q) => selectedByQuestion.has(q.id))
    .sort(bySort)
    .map((q) => ({
      id: q.id,
      question_text: q.question_text,
      explanation: q.explanation,
      options: [...q.quiz_options]
        .sort(bySort)
        .map((o) => ({ id: o.id, option_text: o.option_text, is_correct: o.is_correct })),
      selected_option_id: selectedByQuestion.get(q.id) ?? null,
    }));

  return { attempt, quiz, questions };
}
