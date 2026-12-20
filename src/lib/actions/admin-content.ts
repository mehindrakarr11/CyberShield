"use server";

import { revalidatePath } from "next/cache";
import { mapSaveError } from "@/lib/admin/errors";
import { quizPayload, scenarioPayload } from "@/lib/admin/payload";
import type { ErrorItem, QuizDraft, SaveResult, ScenarioDraft } from "@/lib/admin/types";
import { validateQuiz, validateScenario } from "@/lib/admin/validate";
import { getCurrentUser } from "@/lib/supabase/server";
import { quizDraftSchema, scenarioDraftSchema } from "@/lib/validation/admin";

// Saving quizzes and scenarios from the admin screens.
// Three layers of protection: (1) this check that the caller is an admin, (2) the database
// functions, which check is_admin() again, and (3) Row Level Security underneath.

const fail = (...errors: ErrorItem[]): SaveResult => ({ ok: false, errors });

async function save(
  rpc: "save_quiz" | "save_scenario",
  payload: object,
  paths: string[],
): Promise<SaveResult> {
  const { supabase, user, profile } = await getCurrentUser();
  if (!supabase) return fail({ code: "saveFailed" });
  if (!user || profile?.role !== "admin") return fail({ code: "notAllowed" });

  const { data, error } = await supabase.rpc(rpc, { p: payload });
  if (error || typeof data !== "string")
    return fail({ code: error ? mapSaveError(error) : "saveFailed" });

  for (const path of paths) revalidatePath(path, "layout");
  return { ok: true, id: data };
}

export async function saveQuizAction(input: unknown): Promise<SaveResult> {
  const parsed = quizDraftSchema.safeParse(input);
  if (!parsed.success) return fail({ code: "invalid" });
  const draft = parsed.data as QuizDraft;

  const problems = validateQuiz(draft);
  if (problems.length > 0) return { ok: false, errors: problems };

  return save("save_quiz", quizPayload(draft), ["/[locale]/admin", "/[locale]/quizzes"]);
}

export async function saveScenarioAction(input: unknown): Promise<SaveResult> {
  const parsed = scenarioDraftSchema.safeParse(input);
  if (!parsed.success) return fail({ code: "invalid" });
  const draft = parsed.data as ScenarioDraft;

  const problems = validateScenario(draft);
  if (problems.length > 0) return { ok: false, errors: problems };

  return save("save_scenario", scenarioPayload(draft), ["/[locale]/admin", "/[locale]/scenarios"]);
}
