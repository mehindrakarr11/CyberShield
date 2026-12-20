import { toOptionalTranslated, toTranslated } from "./payload";
import type { BadgeDraft, CategoryDraft, LessonDraft, ResourceDraft } from "./types";

// Turn an editor draft into the database columns (snake_case) for topics, lessons,
// resources and badges. Empty languages are left out of the translated text.

export const categoryRow = (d: CategoryDraft) => ({
  slug: d.slug.trim(),
  name: toTranslated(d.name),
  description: toTranslated(d.description),
  icon: d.icon || null,
  sort_order: d.sortOrder,
  is_active: d.active,
});

export const lessonRow = (d: LessonDraft) => ({
  category_id: d.categoryId,
  slug: d.slug.trim(),
  title: toTranslated(d.title),
  summary: toTranslated(d.summary),
  body: toTranslated(d.body),
  key_takeaways: toOptionalTranslated(d.takeaways),
  difficulty: d.difficulty,
  estimated_minutes: d.minutes,
  audience: d.audience,
  sort_order: d.sortOrder,
  status: d.status,
  reviewed_by: d.reviewedBy.trim() || null,
  reviewed_on: d.reviewedOn || null,
});

export const resourceRow = (d: ResourceDraft) => ({
  type: d.type,
  name: toTranslated(d.name),
  description: toTranslated(d.description),
  phone: d.phone.trim() || null,
  website_url: d.websiteUrl.trim() || null,
  is_featured: d.featured,
  last_verified_on: d.verifiedOn,
  sort_order: d.sortOrder,
  status: d.status,
  reviewed_by: d.reviewedBy.trim() || null,
  reviewed_on: d.reviewedOn || null,
});

/** `code` is only included for a NEW badge: a badge code can never be changed. */
export const badgeRow = (d: BadgeDraft) => ({
  ...(d.id ? {} : { code: d.code }),
  name: toTranslated(d.name),
  description: toTranslated(d.description),
  icon: d.icon || null,
  rule_type: d.ruleType,
  // "finish a whole topic" has no number: it always means every lesson in that topic
  rule_value: d.ruleType === "category_completed" ? 1 : d.ruleValue,
  category_id: d.ruleType === "category_completed" ? d.categoryId : null,
  sort_order: d.sortOrder,
  is_active: d.active,
});
