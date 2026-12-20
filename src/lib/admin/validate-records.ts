import { categoryIcons } from "@/components/learning/categoryIcons";
import { isValidSlug } from "./slug";
import { checkOptional } from "./validate";
import type { BadgeDraft, CategoryDraft, ErrorItem, LessonDraft, ResourceDraft } from "./types";

// Content rules for topics, lessons, resources and badges (requirement FR-ADM-09).
// Checked on the server before saving. The database checks the important ones again.

const blank = (value: string) => value.trim() === "";
const wholeNumber = (n: number, min: number, max: number) =>
  Number.isInteger(n) && n >= min && n <= max;
const isDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

function checkOrder(sortOrder: number, items: ErrorItem[]) {
  if (!wholeNumber(sortOrder, 0, 1000)) items.push({ code: "badOrder" });
}

/** "Published needs a reviewer name and date" (faculty-approved content only). */
function checkReview(
  d: { status: string; reviewedBy: string; reviewedOn: string },
  items: ErrorItem[],
) {
  if (!blank(d.reviewedOn) && !isDate(d.reviewedOn)) items.push({ code: "badDate" });
  if (d.status === "published" && (blank(d.reviewedBy) || blank(d.reviewedOn))) {
    items.push({ code: "needReview" });
  }
}

export function validateCategory(d: CategoryDraft): ErrorItem[] {
  const items: ErrorItem[] = [];
  if (blank(d.name.en)) items.push({ code: "needName" });
  if (blank(d.description.en)) items.push({ code: "needDescription" });
  if (!isValidSlug(d.slug)) items.push({ code: "needSlug" });
  if (d.icon !== "" && !(d.icon in categoryIcons)) items.push({ code: "invalid" });
  checkOrder(d.sortOrder, items);
  return items;
}

export function validateLesson(d: LessonDraft): ErrorItem[] {
  const items: ErrorItem[] = [];
  if (blank(d.title.en)) items.push({ code: "needTitle" });
  if (blank(d.summary.en)) items.push({ code: "needSummary" });
  if (blank(d.body.en)) items.push({ code: "needBody" });
  checkOptional(d.takeaways, items);
  if (!isValidSlug(d.slug)) items.push({ code: "needSlug" });
  if (!d.categoryId) items.push({ code: "needTopic" });
  if (!wholeNumber(d.minutes, 1, 120)) items.push({ code: "badLessonMinutes" });
  if (d.audience.length === 0) items.push({ code: "needAudience" });
  checkOrder(d.sortOrder, items);
  checkReview(d, items);
  return items;
}

export function validateResource(d: ResourceDraft): ErrorItem[] {
  const items: ErrorItem[] = [];
  if (blank(d.name.en)) items.push({ code: "needName" });
  if (blank(d.description.en)) items.push({ code: "needDescription" });
  if (blank(d.phone) && blank(d.websiteUrl)) items.push({ code: "needContact" });
  if (!blank(d.websiteUrl) && !isHttpsUrl(d.websiteUrl.trim())) items.push({ code: "badWebsite" });
  if (!isDate(d.verifiedOn)) items.push({ code: "badDate" });
  checkOrder(d.sortOrder, items);
  checkReview(d, items);
  return items;
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:" && /^https:\/\//i.test(value);
  } catch {
    return false;
  }
}

export function validateBadge(d: BadgeDraft): ErrorItem[] {
  const items: ErrorItem[] = [];
  if (!/^[a-z0-9_]{1,40}$/.test(d.code)) items.push({ code: "badCode" });
  if (blank(d.name.en)) items.push({ code: "needName" });
  if (blank(d.description.en)) items.push({ code: "needDescription" });
  if (d.ruleType === "category_completed") {
    if (!d.categoryId) items.push({ code: "needRuleTopic" });
  } else if (!wholeNumber(d.ruleValue, 1, 1000)) {
    items.push({ code: "badRuleValue" });
  }
  checkOrder(d.sortOrder, items);
  return items;
}
