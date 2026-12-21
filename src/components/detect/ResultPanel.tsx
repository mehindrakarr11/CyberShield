"use client";

import { AlertTriangle, ShieldAlert, ShieldCheck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { submitFeedbackAction, type ScanOutcome } from "@/lib/actions/detection";
import type { RiskLevel } from "@/lib/detection/types";
import { format } from "@/lib/i18n/format";
import type { DetectText } from "./types";

type Success = Extract<ScanOutcome, { ok: true }>;

// Colour is never the only signal: every level also has an icon and a word (NFR-ACC-01).
const levelStyle: Record<RiskLevel, { Icon: LucideIcon; box: string; bar: string }> = {
  low: {
    Icon: ShieldCheck,
    box: "border-success-fg bg-success-bg text-success-fg",
    bar: "bg-success-fg",
  },
  medium: {
    Icon: AlertTriangle,
    box: "border-warning-fg bg-warning-bg text-warning-fg",
    bar: "bg-warning-fg",
  },
  high: {
    Icon: ShieldAlert,
    box: "border-danger-fg bg-danger-bg text-danger-fg",
    bar: "bg-danger-fg",
  },
};

export function RiskLevelName({ level, t }: { level: RiskLevel; t: DetectText }) {
  return <>{{ low: t.levelLow, medium: t.levelMedium, high: t.levelHigh }[level]}</>;
}

/** Score, level, the warning signs found and what to do. Shown after a check. */
export function ResultPanel({
  outcome,
  t,
  locale,
  loggedIn,
}: {
  outcome: Success;
  t: DetectText;
  locale: string;
  loggedIn: boolean;
}) {
  const { result, advice, savedId, saveFailed, reputation } = outcome;
  const { Icon, box, bar } = levelStyle[result.level];
  const summary = { low: t.summaryLow, medium: t.summaryMedium, high: t.summaryHigh }[result.level];
  const indicatorText = t.indicators as Record<string, string>;
  const adviceText = t.advice as Record<string, string>;

  return (
    <section aria-labelledby="result-title" className="space-y-5">
      <h2 id="result-title" className="text-2xl">
        {t.resultTitle}
      </h2>

      {/* On-page warning. A high-risk result is announced to screen readers straight away. */}
      <div
        role={result.level === "high" ? "alert" : "status"}
        className={`flex gap-4 rounded-xl border-l-8 p-5 ${box}`}
      >
        <Icon aria-hidden="true" className="mt-1 h-10 w-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-bold">
            <RiskLevelName level={result.level} t={t} />
          </p>
          <p className="mb-3 text-lg">{summary}</p>
          <div
            role="meter"
            aria-label={format(t.scoreText, { score: result.score })}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={result.score}
            className="h-4 w-full overflow-hidden rounded-full bg-white"
          >
            <div className={`h-full ${bar}`} style={{ width: `${result.score}%` }} />
          </div>
          <p className="mt-1 font-semibold">{format(t.scoreText, { score: result.score })}</p>
        </div>
      </div>

      {reputation === "malicious" && <Alert variant="error">{t.reputationFound}</Alert>}
      {reputation === "not_listed" && <Alert variant="info">{t.reputationClear}</Alert>}

      <Card>
        <h3 className="mb-2 text-xl">{t.signsTitle}</h3>
        {result.indicators.length === 0 ? (
          <p className="text-muted">{t.noSigns}</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-6">
            {result.indicators.map((i) => (
              <li key={i.code}>{indicatorText[i.code] ?? i.code}</li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h3 className="mb-2 text-xl">{t.adviceTitle}</h3>
        <ul className="list-disc space-y-1.5 pl-6">
          {advice.map((code) => (
            <li key={code}>{adviceText[code] ?? code}</li>
          ))}
        </ul>
      </Card>

      <p className="text-sm text-muted">{t.disclaimer}</p>

      {savedId && <p className="font-semibold text-success-fg">{t.savedNotice}</p>}
      {saveFailed && <Alert variant="warning">{t.saveFailed}</Alert>}

      {savedId && <Feedback detectionId={savedId} t={t} />}

      <div className="flex flex-wrap gap-4">
        <Link className="font-semibold text-teal-700 underline" href={`/${locale}/learn`}>
          {t.learnMore}
        </Link>
        {loggedIn && (
          <Link className="font-semibold text-teal-700 underline" href={`/${locale}/report`}>
            {t.reportThis}
          </Link>
        )}
      </div>
    </section>
  );
}

function Feedback({ detectionId, t }: { detectionId: string; t: DetectText }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function send(feedback: "helpful" | "too_high" | "too_low") {
    setState("sending");
    try {
      const out = await submitFeedbackAction({ detectionId, feedback });
      setState(out.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") return <p className="font-semibold text-success-fg">{t.feedbackThanks}</p>;
  return (
    <div role="group" aria-labelledby="feedback-title" className="space-y-2">
      <p id="feedback-title" className="font-semibold text-navy-950">
        {t.feedbackTitle}
      </p>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["helpful", t.feedbackHelpful],
            ["too_high", t.feedbackTooHigh],
            ["too_low", t.feedbackTooLow],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            variant="outline"
            disabled={state === "sending"}
            onClick={() => send(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      {state === "error" && <p className="font-semibold text-danger-fg">{t.feedbackError}</p>}
    </div>
  );
}
