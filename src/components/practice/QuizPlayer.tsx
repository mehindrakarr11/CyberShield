"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { submitQuizAction, type QuizSubmitState } from "@/lib/actions/practice";
import { format } from "@/lib/i18n/format";
import type { PlayerQuiz } from "@/lib/learn/localize";

export interface QuizLabels {
  questionOf: string;
  answeredCount: string;
  previous: string;
  next: string;
  submit: string;
  answerAll: string;
  saveError: string;
  chooseOne: string;
  backToQuizzes: string;
}

/**
 * Shows one question at a time. The learner's picks stay in the browser until "Submit";
 * the server then does the scoring. This component never receives the correct answers.
 */
export function QuizPlayer({
  quiz,
  locale,
  labels,
  backHref,
}: {
  quiz: PlayerQuiz;
  locale: string;
  labels: QuizLabels;
  backHref: string;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [state, formAction, pending] = useActionState<QuizSubmitState, FormData>(
    submitQuizAction,
    {},
  );

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const answered = quiz.questions.filter((q) => answers[q.id]).length;
  const allAnswered = answered === total;
  const isLast = index === total - 1;

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        // Pressing Enter on an option must not send an unfinished quiz
        if (!allAnswered) event.preventDefault();
      }}
      className="space-y-6"
    >
      <input type="hidden" name="quizId" value={quiz.id} />
      <input type="hidden" name="locale" value={locale} />
      {/* every answer given so far travels with the form */}
      {Object.entries(answers).map(([questionId, optionId]) => (
        <input key={questionId} type="hidden" name={`answer:${questionId}`} value={optionId} />
      ))}

      <div>
        <p className="mb-2 text-lg font-bold text-navy-950">
          {format(labels.questionOf, { current: index + 1, total })}
        </p>
        <ProgressBar
          value={Math.round((answered / total) * 100)}
          label={format(labels.answeredCount, { done: answered, total })}
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-3 text-xl font-bold text-navy-950">{question.text}</legend>
        <p className="sr-only">{labels.chooseOne}</p>
        {question.options.map((option) => {
          const checked = answers[question.id] === option.id;
          return (
            <label
              key={option.id}
              className={
                "flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border-2 bg-white p-4 " +
                (checked ? "border-teal-700 bg-teal-50" : "border-line-strong")
              }
            >
              <input
                type="radio"
                // radio inputs are not submitted: the hidden fields above carry the answers
                name={`pick-${question.id}`}
                value={option.id}
                checked={checked}
                onChange={() => setAnswers({ ...answers, [question.id]: option.id })}
                className="mt-1 h-5 w-5 shrink-0 accent-teal-700"
              />
              <span>{option.text}</span>
            </label>
          );
        })}
      </fieldset>

      {state.error === "incomplete" && <Alert variant="error">{labels.answerAll}</Alert>}
      {state.error === "save" && <Alert variant="error">{labels.saveError}</Alert>}
      {isLast && !allAnswered && <Alert variant="info">{labels.answerAll}</Alert>}

      <div className="flex flex-wrap gap-3">
        {index > 0 && (
          <Button type="button" variant="outline" size="lg" onClick={() => setIndex(index - 1)}>
            {labels.previous}
          </Button>
        )}
        {!isLast ? (
          <Button
            type="button"
            size="lg"
            onClick={() => setIndex(index + 1)}
            disabled={!answers[question.id]}
          >
            {labels.next}
          </Button>
        ) : (
          <Button type="submit" size="lg" disabled={!allAnswered || pending}>
            {labels.submit}
          </Button>
        )}
      </div>

      <p>
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
        >
          {labels.backToQuizzes}
        </Link>
      </p>
    </form>
  );
}
