import { z } from "zod";
import { MAX_MESSAGE_LENGTH, MAX_URL_LENGTH } from "@/lib/detection/types";

// Checks run on the SERVER for every detection action. Error texts are codes that the
// page turns into sentences in the visitor's language.

export const scanMessageSchema = z.object({
  text: z.string().trim().min(1, "empty").max(MAX_MESSAGE_LENGTH, "too_long"),
  save: z.boolean(),
});

export const scanUrlSchema = z.object({
  url: z.string().trim().min(1, "empty").max(MAX_URL_LENGTH, "too_long"),
  save: z.boolean(),
});

export const feedbackSchema = z.object({
  detectionId: z.guid(),
  feedback: z.enum(["helpful", "too_high", "too_low"]),
});

export const reportTypes = ["sms", "whatsapp", "email", "website", "call", "other"] as const;
export const reportStatuses = ["new", "reviewing", "resolved", "dismissed"] as const;

export const reportSchema = z.object({
  reportType: z.enum(reportTypes),
  description: z.string().trim().min(10, "short").max(2000, "long"),
});

export const reportStatusSchema = z.object({
  id: z.guid(),
  status: z.enum(reportStatuses),
});
