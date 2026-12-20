"use server";

import { revalidatePath } from "next/cache";
import { mapSaveError } from "@/lib/admin/errors";
import { badgeRow, categoryRow, lessonRow, resourceRow } from "@/lib/admin/payload-records";
import type {
  BadgeDraft,
  CategoryDraft,
  ErrorCode,
  ErrorItem,
  LessonDraft,
  ResourceDraft,
  SaveResult,
} from "@/lib/admin/types";
import {
  validateBadge,
  validateCategory,
  validateLesson,
  validateResource,
} from "@/lib/admin/validate-records";
import { getCurrentUser } from "@/lib/supabase/server";
import {
  badgeDraftSchema,
  categoryDraftSchema,
  lessonDraftSchema,
  resourceDraftSchema,
  statusChangeSchema,
} from "@/lib/validation/admin";

// Saving topics, lessons, resources and badges, and archiving content.
// Protection: (1) this admin check, (2) Row Level Security ("admin all" policies) and
// (3) database constraints (slug format, English required, reviewer needed to publish).
// Nothing here deletes content: items are archived or hidden, so learner progress is kept.

const fail = (...errors: ErrorItem[]): SaveResult => ({ ok: false, errors });

type Table = "categories" | "lessons" | "resources" | "badges";

async function saveRow(
  table: Table,
  id: string | undefined,
  row: Record<string, unknown>,
  options: { recordCreator?: boolean; duplicate?: ErrorCode } = {},
): Promise<SaveResult> {
  const { supabase, user, profile } = await getCurrentUser();
  if (!supabase) return fail({ code: "saveFailed" });
  if (!user || profile?.role !== "admin") return fail({ code: "notAllowed" });

  if (id) {
    const { data, error } = await supabase.from(table).update(row).eq("id", id).select("id");
    if (error) return fail({ code: mapSaveError(error, options.duplicate) });
    // no row changed: it does not exist, or the database refused (not an admin)
    if (!data || data.length === 0) return fail({ code: "notAllowed" });
  } else {
    const { data, error } = await supabase
      .from(table)
      .insert(options.recordCreator ? { ...row, created_by: user.id } : row)
      .select("id")
      .single();
    if (error || !data)
      return fail({ code: error ? mapSaveError(error, options.duplicate) : "saveFailed" });
    id = data.id as string;
  }

  // Topics, lessons and badges show up on many learner pages, so refresh them all.
  revalidatePath("/[locale]", "layout");
  return { ok: true, id };
}

export async function saveCategoryAction(input: unknown): Promise<SaveResult> {
  const parsed = categoryDraftSchema.safeParse(input);
  if (!parsed.success) return fail({ code: "invalid" });
  const draft = parsed.data as CategoryDraft;
  const problems = validateCategory(draft);
  if (problems.length > 0) return { ok: false, errors: problems };
  return saveRow("categories", draft.id, categoryRow(draft));
}

export async function saveLessonAction(input: unknown): Promise<SaveResult> {
  const parsed = lessonDraftSchema.safeParse(input);
  if (!parsed.success) return fail({ code: "invalid" });
  const draft = parsed.data as LessonDraft;
  const problems = validateLesson(draft);
  if (problems.length > 0) return { ok: false, errors: problems };
  return saveRow("lessons", draft.id, lessonRow(draft), { recordCreator: true });
}

export async function saveResourceAction(input: unknown): Promise<SaveResult> {
  const parsed = resourceDraftSchema.safeParse(input);
  if (!parsed.success) return fail({ code: "invalid" });
  const draft = parsed.data as ResourceDraft;
  const problems = validateResource(draft);
  if (problems.length > 0) return { ok: false, errors: problems };
  return saveRow("resources", draft.id, resourceRow(draft), { recordCreator: true });
}

export async function saveBadgeAction(input: unknown): Promise<SaveResult> {
  const parsed = badgeDraftSchema.safeParse(input);
  if (!parsed.success) return fail({ code: "invalid" });
  const draft = parsed.data as BadgeDraft;
  const problems = validateBadge(draft);
  if (problems.length > 0) return { ok: false, errors: problems };
  return saveRow("badges", draft.id, badgeRow(draft), { duplicate: "codeTaken" });
}

/**
 * "Archive" and "Restore as draft" buttons in the lists. Archiving hides an item from
 * learners without deleting anything. Restoring always goes back to DRAFT, never straight to
 * published, so the review step cannot be skipped.
 */
export async function setStatusAction(formData: FormData): Promise<void> {
  const parsed = statusChangeSchema.safeParse({
    kind: formData.get("kind"),
    id: formData.get("id"),
    status: formData.get("status"),
  });
  const { supabase, user, profile } = await getCurrentUser();
  if (!parsed.success || !supabase || !user || profile?.role !== "admin") return;

  const { error } = await supabase
    .from(parsed.data.kind)
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);
  if (error) throw new Error("Could not change the status. Please try again.");
  revalidatePath("/[locale]", "layout");
}
