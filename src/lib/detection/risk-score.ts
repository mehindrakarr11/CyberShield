import type { DetectionKind, DetectionResult, Indicator, RiskLevel } from "./types";

// One scoring rule for messages and links: add up the weights of the warning signs found,
// stop at 100, and name the level from fixed thresholds.
//
// The thresholds are DESIGN CHOICES, not calibrated values. Before relying on them they
// should be tuned against a larger labelled data set (see src/tests/detection-eval.test.ts).

export const RISK_THRESHOLDS = { medium: 30, high: 60 } as const;

export function levelFor(score: number): RiskLevel {
  if (score >= RISK_THRESHOLDS.high) return "high";
  if (score >= RISK_THRESHOLDS.medium) return "medium";
  return "low";
}

/** Sum the weights (each warning sign counts once), cap at 100 and attach the level. */
export function buildResult(kind: DetectionKind, found: Indicator[]): DetectionResult {
  const seen = new Set<string>();
  const indicators = found.filter((i) => !seen.has(i.code) && seen.add(i.code));
  // strongest signs first, so the most important explanation is shown at the top
  indicators.sort((a, b) => b.weight - a.weight);
  const raw = indicators.reduce((sum, i) => sum + i.weight, 0);
  const score = Math.min(100, Math.max(0, Math.round(raw)));
  return { kind, score, level: levelFor(score), indicators };
}
