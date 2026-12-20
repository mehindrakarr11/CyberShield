import { z } from "zod";

// Checks the SHAPE of what the browser sends (types and sizes). The content rules
// (at least one correct option, English required ...) live in src/lib/admin/validate.ts.

const text = z.string().max(4000);
const text3 = z.object({ en: text, kn: text, hi: text });
const id = z.guid();
const optionalUuid = z.union([z.guid(), z.literal("")]);

const shared = {
  id: id.optional(),
  categoryId: optionalUuid,
  lessonId: optionalUuid,
  slug: z.string().max(100),
  title: text3,
  status: z.enum(["draft", "pending_review", "published", "archived"]),
  reviewedBy: z.string().max(200),
  reviewedOn: z.union([z.iso.date(), z.literal("")]),
};

export const quizDraftSchema = z.object({
  ...shared,
  description: text3,
  passPercentage: z.number(),
  questions: z
    .array(
      z.object({
        id,
        text: text3,
        explanation: text3,
        options: z.array(z.object({ id, text: text3, correct: z.boolean() })).max(20),
      }),
    )
    .max(100),
});

export const scenarioDraftSchema = z.object({
  ...shared,
  intro: text3,
  difficulty: z.enum(["beginner", "intermediate"]),
  minutes: z.number(),
  steps: z
    .array(
      z.object({
        id,
        channel: z.enum(["sms", "whatsapp", "email", "call", "website", "social", "other"]),
        sender: text3,
        situation: text3,
        choices: z.array(z.object({ id, text: text3, feedback: text3, safe: z.boolean() })).max(20),
      }),
    )
    .max(50),
});

// ---- topics, lessons, resources, badges ----
const status = z.enum(["draft", "pending_review", "published", "archived"]);
const review = {
  status,
  reviewedBy: z.string().max(200),
  reviewedOn: z.union([z.iso.date(), z.literal("")]),
};
const bodyText = z.string().max(40000);
const body3 = z.object({ en: bodyText, kn: bodyText, hi: bodyText });
const order = z.number();

export const categoryDraftSchema = z.object({
  id: id.optional(),
  slug: z.string().max(100),
  name: text3,
  description: text3,
  icon: z.string().max(40),
  sortOrder: order,
  active: z.boolean(),
});

export const lessonDraftSchema = z.object({
  id: id.optional(),
  categoryId: optionalUuid,
  slug: z.string().max(100),
  title: text3,
  summary: text3,
  body: body3,
  takeaways: body3,
  difficulty: z.enum(["beginner", "intermediate"]),
  minutes: z.number(),
  audience: z.array(z.enum(["student", "senior", "general"])).max(3),
  sortOrder: order,
  ...review,
});

export const resourceDraftSchema = z.object({
  id: id.optional(),
  type: z.enum(["helpline", "official_portal", "guide", "organisation"]),
  name: text3,
  description: text3,
  phone: z.string().max(40),
  websiteUrl: z.string().max(500),
  featured: z.boolean(),
  verifiedOn: z.union([z.iso.date(), z.literal("")]),
  sortOrder: order,
  ...review,
});

export const badgeDraftSchema = z.object({
  id: id.optional(),
  code: z.string().max(60),
  name: text3,
  description: text3,
  icon: z.string().max(40),
  ruleType: z.enum([
    "lessons_completed",
    "scenarios_completed",
    "quizzes_passed",
    "category_completed",
    "perfect_quiz",
  ]),
  ruleValue: z.number(),
  categoryId: optionalUuid,
  sortOrder: order,
  active: z.boolean(),
});

export const statusChangeSchema = z.object({
  kind: z.enum(["lessons", "scenarios", "quizzes", "resources"]),
  id,
  status: z.enum(["archived", "draft"]),
});
