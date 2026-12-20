import type { Locale } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/localized";
import type { Channel, QuizForTaking, ScenarioWithSteps } from "@/types/content";

// The player screens run in the browser, so we turn the translatable database fields into
// plain strings of the visitor's language on the SERVER first. This also tells us whether
// any English fallback text was used, so the page can show the notice.

export interface PlayerScenario {
  id: string;
  title: string;
  intro: string;
  steps: {
    id: string;
    channel: Channel;
    sender: string | null;
    situation: string;
    choices: { id: string; text: string; feedback: string; isSafe: boolean }[];
  }[];
  usedFallback: boolean;
}

export function localizeScenario(scenario: ScenarioWithSteps, locale: Locale): PlayerScenario {
  let usedFallback = false;
  const pick = (value: Parameters<typeof localized>[0]) => {
    const result = localized(value, locale);
    if (result.isFallback) usedFallback = true;
    return result.text;
  };
  const title = pick(scenario.title);
  const intro = pick(scenario.intro);
  const steps = scenario.steps.map((step) => ({
    id: step.id,
    channel: step.channel,
    sender: step.sender_label ? pick(step.sender_label) : null,
    situation: pick(step.situation),
    choices: step.choices.map((c) => ({
      id: c.id,
      text: pick(c.choice_text),
      feedback: pick(c.feedback),
      isSafe: c.is_safe,
    })),
  }));
  return { id: scenario.id, title, intro, steps, usedFallback };
}

export interface PlayerQuiz {
  id: string;
  title: string;
  description: string | null;
  questions: { id: string; text: string; options: { id: string; text: string }[] }[];
  usedFallback: boolean;
}

export function localizeQuiz(quiz: QuizForTaking, locale: Locale): PlayerQuiz {
  let usedFallback = false;
  const pick = (value: Parameters<typeof localized>[0]) => {
    const result = localized(value, locale);
    if (result.isFallback) usedFallback = true;
    return result.text;
  };
  return {
    id: quiz.id,
    title: pick(quiz.title),
    description: quiz.description ? pick(quiz.description) : null,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      text: pick(q.question_text),
      options: q.options.map((o) => ({ id: o.id, text: pick(o.option_text) })),
    })),
    usedFallback,
  };
}
