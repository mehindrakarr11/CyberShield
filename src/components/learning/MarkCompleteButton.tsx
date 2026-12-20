"use client";

import { CheckCircle2 } from "lucide-react";
import { useActionState } from "react";
import { NewBadgeAlert } from "@/components/achievements/NewBadgeAlert";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { setLessonCompleted, type ProgressState } from "@/lib/actions/progress";

interface Labels {
  markComplete: string;
  markIncomplete: string;
  completedMsg: string;
  saveError: string;
  newBadgeTitle: string;
  newBadgeName: string;
  viewAchievements: string;
}

/** Lets a logged-in learner tick a lesson as completed (or undo it). */
export function MarkCompleteButton({
  lessonId,
  completed,
  locale,
  labels,
}: {
  lessonId: string;
  completed: boolean;
  locale: string;
  labels: Labels;
}) {
  const [state, formAction, pending] = useActionState<ProgressState, FormData>(
    setLessonCompleted,
    {},
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="completed" value={completed ? "false" : "true"} />
      {completed && (
        <p className="flex items-center gap-2 font-semibold text-success-fg">
          <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
          {labels.completedMsg}
        </p>
      )}
      {state.error && <Alert variant="error">{labels.saveError}</Alert>}
      <NewBadgeAlert
        names={state.newBadges ?? []}
        href={`/${locale}/achievements`}
        labels={labels}
      />
      <Button
        type="submit"
        variant={completed ? "outline" : "primary"}
        size="lg"
        disabled={pending}
      >
        {completed ? labels.markIncomplete : labels.markComplete}
      </Button>
    </form>
  );
}
