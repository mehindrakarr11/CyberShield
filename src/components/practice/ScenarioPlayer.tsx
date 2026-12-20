"use client";

import { CheckCircle2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { NewBadgeAlert } from "@/components/achievements/NewBadgeAlert";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { completeScenario } from "@/lib/actions/practice";
import { format } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/config";
import type { PlayerScenario } from "@/lib/learn/localize";
import { ChannelMockup, type ChannelLabels } from "./ChannelMockup";

export interface ScenarioLabels extends ChannelLabels {
  start: string;
  fictionalNote: string;
  stepOf: string;
  whatDoYouDo: string;
  chooseOne: string;
  confirm: string;
  safeChoice: string;
  riskyChoice: string;
  yourChoice: string;
  next: string;
  seeSummary: string;
  summaryTitle: string;
  summaryScore: string;
  summaryGreat: string;
  summaryTryAgain: string;
  recapTitle: string;
  saving: string;
  saved: string;
  saveError: string;
  retrySave: string;
  replay: string;
  backToScenarios: string;
  newBadgeTitle: string;
  newBadgeName: string;
  viewAchievements: string;
}

type Phase = "intro" | "step" | "summary";

/** Plays one scenario: intro, then one step at a time, then a summary. No timers (FR-SCEN-09). */
export function ScenarioPlayer({
  scenario,
  labels,
  backHref,
  locale,
}: {
  scenario: PlayerScenario;
  labels: ScenarioLabels;
  backHref: string;
  locale: Locale;
}) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [saveState, setSaveState] = useState<"idle" | "saved" | "error">("idle");
  const [serverScore, setServerScore] = useState<{ safe: number; total: number } | null>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  const total = scenario.steps.length;
  const step = scenario.steps[index];
  const isLast = index === total - 1;

  function save(finalPicks: Record<string, string>) {
    setSaveState("idle");
    startTransition(async () => {
      const result = await completeScenario({ scenarioId: scenario.id, locale, picks: finalPicks });
      if (result.ok) {
        setServerScore({ safe: result.safeChoices, total: result.totalSteps });
        setNewBadges(result.newBadges);
        setSaveState("saved");
      } else {
        setSaveState("error");
      }
    });
  }

  function restart() {
    setPhase("intro");
    setIndex(0);
    setSelected(null);
    setConfirmed(false);
    setPicks({});
    setSaveState("idle");
    setServerScore(null);
    setNewBadges([]);
  }

  function next() {
    if (!step || !selected) return;
    const updated = { ...picks, [step.id]: selected };
    setPicks(updated);
    if (isLast) {
      setPhase("summary");
      save(updated);
    } else {
      setIndex(index + 1);
      setSelected(null);
      setConfirmed(false);
    }
  }

  if (phase === "intro") {
    return (
      <div className="space-y-6">
        <p className="text-lg">{scenario.intro}</p>
        <Alert variant="warning">{labels.fictionalNote}</Alert>
        <Button size="lg" onClick={() => setPhase("step")}>
          {labels.start}
        </Button>
      </div>
    );
  }

  if (phase === "summary") {
    const safe =
      serverScore?.safe ??
      scenario.steps.filter((s) => s.choices.find((c) => c.id === picks[s.id])?.isSafe).length;
    const great = safe === total;
    return (
      <div className="space-y-6">
        <h2 className="text-2xl">{labels.summaryTitle}</h2>
        <Alert variant={great ? "success" : "info"}>
          <p className="font-bold">{format(labels.summaryScore, { safe, total })}</p>
          <p>{great ? labels.summaryGreat : labels.summaryTryAgain}</p>
        </Alert>

        {pending && <p role="status">{labels.saving}</p>}
        {saveState === "saved" && (
          <p role="status" className="font-semibold text-success-fg">
            {labels.saved}
          </p>
        )}
        <NewBadgeAlert names={newBadges} href={`/${locale}/achievements`} labels={labels} />
        {saveState === "error" && (
          <div className="space-y-3">
            <Alert variant="error">{labels.saveError}</Alert>
            <Button variant="outline" onClick={() => save(picks)} disabled={pending}>
              {labels.retrySave}
            </Button>
          </div>
        )}

        <section aria-labelledby="recap" className="space-y-4">
          <h3 id="recap" className="text-xl">
            {labels.recapTitle}
          </h3>
          <ol className="space-y-4">
            {scenario.steps.map((s, i) => {
              const choice = s.choices.find((c) => c.id === picks[s.id]);
              const safeChoice = s.choices.find((c) => c.isSafe);
              return (
                <li key={s.id}>
                  <Card>
                    <p className="mb-1 text-sm font-semibold text-muted">
                      {format(labels.stepOf, { current: i + 1, total })}
                    </p>
                    <p className="mb-2 font-semibold">
                      {format(labels.yourChoice, { choice: choice?.text ?? "" })}
                    </p>
                    <p className="mb-2">
                      <ChoiceBadge safe={!!choice?.isSafe} labels={labels} />
                    </p>
                    <p>{choice?.feedback}</p>
                    {!choice?.isSafe && safeChoice && (
                      <p className="mt-2 font-semibold text-success-fg">
                        {labels.safeChoice}: {safeChoice.text}
                      </p>
                    )}
                  </Card>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button onClick={restart}>{labels.replay}</Button>
          <ButtonLink href={backHref} variant="outline">
            {labels.backToScenarios}
          </ButtonLink>
        </div>
      </div>
    );
  }

  const chosen = step.choices.find((c) => c.id === selected);
  return (
    <div className="space-y-6">
      <p className="font-semibold text-muted">
        {format(labels.stepOf, { current: index + 1, total })}
      </p>

      <ChannelMockup
        channel={step.channel}
        sender={step.sender}
        text={step.situation}
        labels={labels}
      />

      <fieldset disabled={confirmed} className="space-y-3">
        <legend className="mb-2 text-xl font-bold text-navy-950">{labels.whatDoYouDo}</legend>
        <p className="sr-only">{labels.chooseOne}</p>
        {step.choices.map((choice) => (
          <label
            key={choice.id}
            className={
              "flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border-2 bg-white p-4 " +
              (selected === choice.id ? "border-teal-700 bg-teal-50" : "border-line-strong")
            }
          >
            <input
              type="radio"
              name={`step-${step.id}`}
              value={choice.id}
              checked={selected === choice.id}
              onChange={() => setSelected(choice.id)}
              className="mt-1 h-5 w-5 shrink-0 accent-teal-700"
            />
            <span>{choice.text}</span>
          </label>
        ))}
      </fieldset>

      {!confirmed ? (
        <Button size="lg" disabled={!selected} onClick={() => setConfirmed(true)}>
          {labels.confirm}
        </Button>
      ) : (
        chosen && (
          <div className="space-y-4">
            <Alert variant={chosen.isSafe ? "success" : "warning"}>
              <p className="font-bold">
                <ChoiceBadge safe={chosen.isSafe} labels={labels} />
              </p>
              <p className="mt-1">{chosen.feedback}</p>
            </Alert>
            <Button size="lg" onClick={next}>
              {isLast ? labels.seeSummary : labels.next}
            </Button>
          </div>
        )
      )}

      <p>
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
        >
          {labels.backToScenarios}
        </Link>
      </p>
    </div>
  );
}

function ChoiceBadge({ safe, labels }: { safe: boolean; labels: ScenarioLabels }) {
  return (
    <Badge variant={safe ? "success" : "danger"}>
      <span className="inline-flex items-center gap-1">
        {safe ? (
          <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
        ) : (
          <ShieldAlert aria-hidden="true" className="h-4 w-4" />
        )}
        {safe ? labels.safeChoice : labels.riskyChoice}
      </span>
    </Badge>
  );
}
