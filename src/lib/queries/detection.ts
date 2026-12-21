import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Indicator, RiskLevel } from "@/lib/detection/types";

// Reads for the scam detection pages. Row Level Security limits what each person can see:
// learners read only their own rows; admins read every report.

function check<T>(result: { data: T | null; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Could not load ${what}: ${result.error.message}`);
  return (result.data ?? ([] as unknown)) as T;
}

export interface HistoryRow {
  id: string;
  detection_type: "message" | "url";
  risk_score: number;
  risk_level: RiskLevel;
  detected_indicators: Indicator[];
  created_at: string;
}

export async function getDetectionHistory(
  supabase: SupabaseClient,
  userId: string,
  limit = 50,
): Promise<HistoryRow[]> {
  return check(
    await supabase
      .from("detection_history")
      .select("id, detection_type, risk_score, risk_level, detected_indicators, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit),
    "your scan history",
  );
}

/** Totals for the dashboard card (counted by the database, not in the browser). */
export async function getDetectionSummary(supabase: SupabaseClient, userId: string) {
  const count = async (level?: RiskLevel) => {
    let q = supabase
      .from("detection_history")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);
    if (level) q = q.eq("risk_level", level);
    const { count: n, error } = await q;
    if (error) throw new Error(`Could not load your scan totals: ${error.message}`);
    return n ?? 0;
  };
  const [total, high] = await Promise.all([count(), count("high")]);
  return { total, high };
}

export interface ReportRow {
  id: string;
  report_type: "sms" | "whatsapp" | "email" | "website" | "call" | "other";
  description: string;
  status: "new" | "reviewing" | "resolved" | "dismissed";
  created_at: string;
  reviewed_at: string | null;
}

export async function getMyReports(supabase: SupabaseClient, userId: string): Promise<ReportRow[]> {
  return check(
    await supabase
      .from("scam_reports")
      .select("id, report_type, description, status, created_at, reviewed_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
    "your reports",
  );
}

/** Admin: every report, newest first. The reporter's name is deliberately not selected. */
export async function getAllReports(supabase: SupabaseClient, limit = 200): Promise<ReportRow[]> {
  return check(
    await supabase
      .from("scam_reports")
      .select("id, report_type, description, status, created_at, reviewed_at")
      .order("created_at", { ascending: false })
      .limit(limit),
    "scam reports",
  );
}

export interface DetectionStats {
  scansTotal: number;
  scans30Days: number;
  byType: { message: number; url: number };
  byLevel: { low: number; medium: number; high: number };
  reports: { new: number; reviewing: number; resolved: number; dismissed: number };
  feedback: { helpful: number; tooHigh: number; tooLow: number };
}

const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : 0;
};
const obj = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

export function parseDetectionStats(raw: unknown): DetectionStats {
  const r = obj(raw);
  const t = obj(r.by_type);
  const l = obj(r.by_level);
  const p = obj(r.reports);
  const f = obj(r.feedback);
  return {
    scansTotal: num(r.scans_total),
    scans30Days: num(r.scans_30_days),
    byType: { message: num(t.message), url: num(t.url) },
    byLevel: { low: num(l.low), medium: num(l.medium), high: num(l.high) },
    reports: {
      new: num(p.new),
      reviewing: num(p.reviewing),
      resolved: num(p.resolved),
      dismissed: num(p.dismissed),
    },
    feedback: { helpful: num(f.helpful), tooHigh: num(f.too_high), tooLow: num(f.too_low) },
  };
}

/** Admin only: the database function refuses everyone else. */
export async function getAdminDetectionStats(supabase: SupabaseClient): Promise<DetectionStats> {
  const { data, error } = await supabase.rpc("admin_detection_stats");
  if (error) throw new Error(`Could not load detection statistics: ${error.message}`);
  return parseDetectionStats(data);
}
