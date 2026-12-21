"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { adviceFor, type AdviceCode } from "@/lib/detection/advice";
import { detectMessage } from "@/lib/detection/message-detector";
import { allowRequest } from "@/lib/detection/rate-limit";
import { redact } from "@/lib/detection/redact";
import { checkReputation, type Reputation } from "@/lib/detection/reputation";
import { buildResult } from "@/lib/detection/risk-score";
import type { DetectionResult } from "@/lib/detection/types";
import { analyzeUrl, URL_WEIGHTS } from "@/lib/detection/url-detector";
import { getCurrentUser } from "@/lib/supabase/server";
import {
  feedbackSchema,
  reportSchema,
  reportStatusSchema,
  scanMessageSchema,
  scanUrlSchema,
} from "@/lib/validation/detection";

// Scam detection actions. Everything is checked here on the server, even though the forms
// check too. Rules this file keeps:
//   * The scanned text or link is analysed and then dropped. It is never stored or logged.
//   * Only the result (type, score, level, warning-sign codes) may be saved, and only for a
//     logged-in person who ticked "save".
//   * A submitted link is never opened by the server (that would be an SSRF risk).

export type ScanError = "empty" | "too_long" | "invalid_url" | "rate_limited";

export type ScanOutcome =
  | {
      ok: true;
      result: DetectionResult;
      advice: AdviceCode[];
      /** id of the saved history row, when the result was saved */
      savedId: string | null;
      /** the person asked to save, but saving failed */
      saveFailed: boolean;
      /** links only: answer of the optional known-dangerous-link service */
      reputation?: Reputation;
    }
  | { ok: false; error: ScanError };

/** Who is asking: the account if logged in, otherwise the network address. */
async function requesterKey(userId: string | null): Promise<string> {
  if (userId) return `user:${userId}`;
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return `ip:${ip}`;
}

async function saveScan(
  result: DetectionResult,
): Promise<{ savedId: string | null; saveFailed: boolean }> {
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return { savedId: null, saveFailed: true };
  const { data, error } = await supabase
    .from("detection_history")
    .insert({
      user_id: user.id,
      detection_type: result.kind,
      risk_score: result.score,
      risk_level: result.level,
      detected_indicators: result.indicators,
    })
    .select("id")
    .single();
  if (error || !data) return { savedId: null, saveFailed: true };
  revalidatePath("/[locale]/detect/history", "page");
  revalidatePath("/[locale]/dashboard", "layout");
  return { savedId: data.id as string, saveFailed: false };
}

async function finish(
  result: DetectionResult,
  save: boolean,
  loggedIn: boolean,
  reputation?: Reputation,
): Promise<ScanOutcome> {
  const saved = save && loggedIn ? await saveScan(result) : { savedId: null, saveFailed: false };
  return {
    ok: true,
    result,
    advice: adviceFor(result.indicators, result.level),
    ...saved,
    reputation,
  };
}

export async function scanMessageAction(input: {
  text: string;
  save: boolean;
}): Promise<ScanOutcome> {
  const parsed = scanMessageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message === "too_long" ? "too_long" : "empty",
    };
  }
  const { user } = await getCurrentUser();
  if (!allowRequest(await requesterKey(user?.id ?? null))) {
    return { ok: false, error: "rate_limited" };
  }
  return finish(detectMessage(parsed.data.text), parsed.data.save, !!user);
}

export async function scanUrlAction(input: { url: string; save: boolean }): Promise<ScanOutcome> {
  const parsed = scanUrlSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message === "too_long" ? "too_long" : "empty",
    };
  }
  const { user } = await getCurrentUser();
  if (!allowRequest(await requesterKey(user?.id ?? null))) {
    return { ok: false, error: "rate_limited" };
  }

  const analysis = analyzeUrl(parsed.data.url);
  if (!analysis.valid) {
    return { ok: false, error: analysis.reason === "too_long" ? "too_long" : "invalid_url" };
  }

  let result = analysis.result;
  let reputation: Reputation | undefined;
  if (analysis.href) {
    // Only the address text goes to the lookup service; our server never opens it.
    reputation = await checkReputation(analysis.href);
    if (reputation === "malicious") {
      result = buildResult("url", [
        ...result.indicators,
        { code: "known_malicious", weight: URL_WEIGHTS.known_malicious },
      ]);
    }
  }
  return finish(result, parsed.data.save, !!user, reputation);
}

export type FeedbackOutcome = { ok: true } | { ok: false };

export async function submitFeedbackAction(input: {
  detectionId: string;
  feedback: "helpful" | "too_high" | "too_low";
}): Promise<FeedbackOutcome> {
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return { ok: false };

  // The database accepts this only for the person's own scan (row level security).
  const { error } = await supabase
    .from("detection_feedback")
    .upsert(
      { detection_id: parsed.data.detectionId, user_id: user.id, feedback: parsed.data.feedback },
      { onConflict: "detection_id,user_id" },
    );
  return error ? { ok: false } : { ok: true };
}

export async function clearHistoryAction(): Promise<{ ok: boolean }> {
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return { ok: false };
  const { error } = await supabase.from("detection_history").delete().eq("user_id", user.id);
  if (error) return { ok: false };
  revalidatePath("/[locale]/detect/history", "page");
  revalidatePath("/[locale]/dashboard", "layout");
  return { ok: true };
}

export type ReportOutcome =
  { ok: true } | { ok: false; error: "short" | "long" | "limit" | "login" | "save" };

export async function submitReportAction(input: {
  reportType: string;
  description: string;
}): Promise<ReportOutcome> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    const code = parsed.error.issues[0]?.message;
    return { ok: false, error: code === "long" ? "long" : "short" };
  }
  const { supabase, user } = await getCurrentUser();
  if (!supabase || !user) return { ok: false, error: "login" };

  // Phone numbers, e-mail addresses and long numbers are removed before anything is stored.
  const description = redact(parsed.data.description);
  const { error } = await supabase.from("scam_reports").insert({
    user_id: user.id,
    report_type: parsed.data.reportType,
    description,
  });
  if (error) return { ok: false, error: error.code === "54000" ? "limit" : "save" };
  revalidatePath("/[locale]/report", "page");
  revalidatePath("/[locale]/admin/reports", "page");
  revalidatePath("/[locale]/admin", "page");
  return { ok: true };
}

export async function updateReportStatusAction(input: {
  id: string;
  status: string;
}): Promise<{ ok: boolean }> {
  const parsed = reportStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { supabase, user, profile } = await getCurrentUser();
  if (!supabase || !user || profile?.role !== "admin") return { ok: false };

  // Row level security allows this only for admins; zero changed rows means refused.
  const { data, error } = await supabase
    .from("scam_reports")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .select("id");
  if (error || !data || data.length === 0) return { ok: false };
  revalidatePath("/[locale]/admin/reports", "page");
  revalidatePath("/[locale]/admin", "page");
  revalidatePath("/[locale]/report", "page");
  return { ok: true };
}
