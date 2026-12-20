"use server";

import { revalidatePath } from "next/cache";
import { awardBadges } from "@/lib/badges/award";
import { t } from "@/lib/i18n/localized";
import { createClient } from "@/lib/supabase/server";
import { localeFrom } from "./form";
import { lessonCompletionSchema } from "@/lib/validation/forms";

export interface ProgressState {
  error?: boolean;
  /** names (in the learner's language) of badges earned by this action */
  newBadges?: string[];
}

/**
 * Mark a lesson completed (or not completed) for the logged-in learner.
 * The database refuses rows for any other user (Row Level Security), so even a
 * tampered form cannot change someone else's progress.
 */
export async function setLessonCompleted(
  _prev: ProgressState,
  formData: FormData,
): Promise<ProgressState> {
  const parsed = lessonCompletionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: true };

  const supabase = await createClient();
  if (!supabase) return { error: true };

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: true };

  // The lesson must be readable (published) by this user.
  const { data: lesson } = await supabase
    .from("lessons")
    .select("id")
    .eq("id", parsed.data.lessonId)
    .eq("status", "published")
    .maybeSingle();
  if (!lesson) return { error: true };

  const now = new Date().toISOString();
  const { error } = await supabase.from("lesson_progress").upsert(
    {
      user_id: auth.user.id,
      lesson_id: lesson.id,
      last_viewed_at: now,
      completed_at: parsed.data.completed ? now : null,
    },
    { onConflict: "user_id,lesson_id" },
  );
  if (error) return { error: true };

  // Refresh every lesson page, the Learning Centre and the learner's own pages.
  revalidatePath("/[locale]/learn", "layout");
  revalidatePath("/[locale]/dashboard", "layout");

  // Marking a lesson as NOT completed never removes a badge; completing may earn one.
  if (!parsed.data.completed) return {};
  const locale = localeFrom(formData);
  const earned = await awardBadges(supabase, auth.user.id);
  return { newBadges: earned.map((b) => t(b.name, locale)) };
}
