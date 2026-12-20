import { z } from "zod";

// Error texts are codes, translated by the form (see src/lib/validation/auth.ts).
export const profileSchema = z.object({
  fullName: z.string().trim().min(1, "required").max(100, "nameTooLong"),
  preferredLanguage: z.enum(["en", "kn", "hi"]),
  ageGroup: z.enum(["student", "adult", "senior", ""]).transform((v) => v || null),
});

export const lessonCompletionSchema = z.object({
  lessonId: z.uuid(),
  completed: z.enum(["true", "false"]).transform((v) => v === "true"),
});

export const scenarioSubmitSchema = z.object({
  scenarioId: z.uuid(),
  /** page language, used to name any badge that is earned */
  locale: z.enum(["en", "kn", "hi"]),
  /** stepId -> chosen choiceId */
  picks: z.record(z.uuid(), z.uuid()),
});

export const quizSubmitSchema = z.object({
  quizId: z.uuid(),
  /** questionId -> chosen optionId */
  answers: z.record(z.uuid(), z.uuid()),
});
