"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { awardBadges } from "@/lib/badges/award";
import { hasLocale, defaultLocale, type Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/localized";
import { scoreQuiz } from "@/lib/scoring/quiz";
import { scoreScenario } from "@/lib/scoring/scenario";
import { createClient } from "@/lib/supabase/server";
import { quizSubmitSchema, scenarioSubmitSchema } from "@/lib/validation/forms";

// Scores are ALWAYS calculated here, on the server, from the answers stored in the database.
// The browser only sends which options the learner picked, never a score.

export type ScenarioSaveResult =
  { ok: true; safeChoices: number; totalSteps: number; newBadges: string[] } | { ok: false };

export async function completeScenario(input: {
  scenarioId: string;
  locale: Locale;
  picks: Record<string, string>;
}): Promise<ScenarioSaveResult> {
  const parsed = scenarioSubmitSchema.safeParse(input);
  if (!parsed.success) return { ok: false };

  const supabase = await createClient();
  if (!supabase) return { ok: false };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false };

  const { data: steps, error } = await supabase
    .from("scenario_steps")
    .select("id, scenario_choices ( id, is_safe )")
    .eq("scenario_id", parsed.data.scenarioId);
  if (error || !steps || steps.length === 0) return { ok: false };

  // Every step needs exactly one pick, and the pick must be a choice of THAT step.
  const keys = steps.map(
    (s: { id: string; scenario_choices: { id: string; is_safe: boolean }[] }) => ({
      stepId: s.id,
      safeChoiceIds: s.scenario_choices.filter((c) => c.is_safe).map((c) => c.id),
    }),
  );
  for (const step of steps as { id: string; scenario_choices: { id: string }[] }[]) {
    const pick = parsed.data.picks[step.id];
    if (!pick || !step.scenario_choices.some((c) => c.id === pick)) return { ok: false };
  }

  const score = scoreScenario(keys, parsed.data.picks);
  const { error: insertError } = await supabase.from("scenario_attempts").insert({
    user_id: auth.user.id,
    scenario_id: parsed.data.scenarioId,
    safe_choices: score.safeChoices,
    total_steps: score.totalSteps,
  });
  if (insertError) return { ok: false };

  revalidatePath("/[locale]/scenarios", "layout");
  revalidatePath("/[locale]/dashboard", "layout");
  const earned = await awardBadges(supabase, auth.user.id);
  return { ok: true, ...score, newBadges: earned.map((b) => t(b.name, parsed.data.locale)) };
}

export interface QuizSubmitState {
  error?: "incomplete" | "save";
}

/** Score a quiz, save the attempt and every answer, then show the result page. */
export async function submitQuizAction(
  _prev: QuizSubmitState,
  formData: FormData,
): Promise<QuizSubmitState> {
  const localeValue = formData.get("locale")?.toString();
  const locale = hasLocale(localeValue) ? localeValue : defaultLocale;

  // Answers arrive as form fields named "answer:<questionId>" = <optionId>
  const answers: Record<string, string> = {};
  for (const [name, value] of formData.entries()) {
    if (name.startsWith("answer:") && typeof value === "string") answers[name.slice(7)] = value;
  }
  const parsed = quizSubmitSchema.safeParse({ quizId: formData.get("quizId"), answers });
  if (!parsed.success) return { error: "incomplete" };

  const supabase = await createClient();
  if (!supabase) return { error: "save" };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/${locale}/login`);

  // Load the real questions with their correct options (only the server sees is_correct here).
  const { data: quiz, error } = await supabase
    .from("quizzes")
    .select("id, slug, pass_percentage, quiz_questions ( id, quiz_options ( id, is_correct ) )")
    .eq("id", parsed.data.quizId)
    .eq("status", "published")
    .maybeSingle();
  if (error || !quiz) return { error: "save" };

  const questions = quiz.quiz_questions as {
    id: string;
    quiz_options: { id: string; is_correct: boolean }[];
  }[];
  if (questions.length === 0) return { error: "save" };

  for (const q of questions) {
    const picked = parsed.data.answers[q.id];
    // missing answer, or an option that does not belong to this question
    if (!picked || !q.quiz_options.some((o) => o.id === picked)) return { error: "incomplete" };
  }

  const keys = questions.map((q) => ({
    questionId: q.id,
    correctOptionId: q.quiz_options.find((o) => o.is_correct)?.id ?? "",
  }));
  const result = scoreQuiz(keys, parsed.data.answers, quiz.pass_percentage);

  const { data: attempt, error: attemptError } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: auth.user.id,
      quiz_id: quiz.id,
      score: result.score,
      total_questions: result.totalQuestions,
      percentage: result.percentage,
      passed: result.passed,
    })
    .select("id")
    .single();
  if (attemptError || !attempt) return { error: "save" };

  const { error: answersError } = await supabase.from("quiz_attempt_answers").insert(
    result.results.map((r) => ({
      attempt_id: attempt.id,
      question_id: r.questionId,
      selected_option_id: r.selectedOptionId,
      is_correct: r.isCorrect,
    })),
  );
  if (answersError) return { error: "save" };

  revalidatePath("/[locale]/quizzes", "layout");
  revalidatePath("/[locale]/dashboard", "layout");

  // The result page announces badges earned just now (it checks them against the database).
  const earned = await awardBadges(supabase, auth.user.id);
  const query = earned.length ? `?earned=${earned.map((b) => b.code).join(",")}` : "";
  redirect(`/${locale}/quizzes/${quiz.slug}/result/${attempt.id}${query}`);
}
