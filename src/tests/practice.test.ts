import { describe, expect, it } from "vitest";
import { localizeQuiz, localizeScenario } from "@/lib/learn/localize";
import { scoreQuiz } from "@/lib/scoring/quiz";
import { scoreScenario } from "@/lib/scoring/scenario";
import { quizSubmitSchema, scenarioSubmitSchema } from "@/lib/validation/forms";
import type { QuizForTaking, ScenarioWithSteps } from "@/types/content";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const scenario: ScenarioWithSteps = {
  id: id(1),
  category_id: id(2),
  lesson_id: null,
  slug: "s",
  title: { en: "Urgent SMS", kn: "ತುರ್ತು SMS" },
  intro: { en: "Intro" },
  difficulty: "beginner",
  estimated_minutes: 3,
  steps: [
    {
      id: id(10),
      step_number: 1,
      channel: "sms",
      sender_label: { en: "EX-BANK" },
      situation: { en: "Update KYC now", kn: "KYC ನವೀಕರಿಸಿ" },
      choices: [
        {
          id: id(11),
          choice_text: { en: "Tap link" },
          feedback: { en: "Unsafe" },
          is_safe: false,
          sort_order: 1,
        },
        {
          id: id(12),
          choice_text: { en: "Open app" },
          feedback: { en: "Safe" },
          is_safe: true,
          sort_order: 2,
        },
      ],
    },
  ],
};

describe("localizeScenario", () => {
  it("uses Kannada where available and flags English fallback for the rest", () => {
    const p = localizeScenario(scenario, "kn");
    expect(p.title).toBe("ತುರ್ತು SMS");
    expect(p.steps[0].situation).toBe("KYC ನವೀಕರಿಸಿ");
    expect(p.steps[0].choices[0].text).toBe("Tap link"); // not translated yet
    expect(p.usedFallback).toBe(true);
  });
  it("does not flag a fallback for English", () => {
    expect(localizeScenario(scenario, "en").usedFallback).toBe(false);
  });
  it("keeps the safe flag", () => {
    expect(localizeScenario(scenario, "en").steps[0].choices.map((c) => c.isSafe)).toEqual([
      false,
      true,
    ]);
  });
});

describe("localizeQuiz", () => {
  const quiz: QuizForTaking = {
    id: id(20),
    slug: "q",
    title: { en: "OTP basics" },
    description: null,
    pass_percentage: 60,
    questions: [
      {
        id: id(21),
        question_text: { en: "Question?" },
        options: [
          { id: id(22), option_text: { en: "A" } },
          { id: id(23), option_text: { en: "B" } },
        ],
      },
    ],
  };
  it("never contains the correct answer: only ids and text", () => {
    const player = localizeQuiz(quiz, "en");
    const json = JSON.stringify(player);
    expect(json).not.toContain("is_correct");
    expect(json).not.toContain("isCorrect");
    expect(Object.keys(player.questions[0].options[0]).sort()).toEqual(["id", "text"]);
  });
  it("handles a quiz without a description", () => {
    expect(localizeQuiz(quiz, "en").description).toBeNull();
  });
});

describe("submit validation", () => {
  it("accepts the hand-made ids used by supabase/seed.sql", () => {
    // Zod's strict uuid() rejects these (version 0); the sample content must still work.
    const quizId = "f0000000-0000-0000-0000-000000000001";
    const questionId = "f1000000-0000-0000-0000-000000000001";
    expect(quizSubmitSchema.safeParse({ quizId, answers: { [questionId]: quizId } }).success).toBe(
      true,
    );
  });
  it("accepts ids and rejects anything else", () => {
    expect(quizSubmitSchema.safeParse({ quizId: id(1), answers: { [id(2)]: id(3) } }).success).toBe(
      true,
    );
    expect(quizSubmitSchema.safeParse({ quizId: "nope", answers: {} }).success).toBe(false);
    expect(
      quizSubmitSchema.safeParse({ quizId: id(1), answers: { [id(2)]: "'; drop table" } }).success,
    ).toBe(false);
    expect(
      scenarioSubmitSchema.safeParse({ scenarioId: id(1), locale: "en", picks: { [id(2)]: id(3) } })
        .success,
    ).toBe(true);
    expect(
      scenarioSubmitSchema.safeParse({ scenarioId: id(1), locale: "en", picks: { x: id(3) } })
        .success,
    ).toBe(false);
    expect(
      scenarioSubmitSchema.safeParse({ scenarioId: id(1), locale: "xx", picks: { [id(2)]: id(3) } })
        .success,
    ).toBe(false);
  });
});

describe("scoring edge cases used by the actions", () => {
  it("a quiz with a missing answer key can never be passed", () => {
    // a question with no correct option stored (bad admin data) scores as wrong
    const r = scoreQuiz([{ questionId: "q1", correctOptionId: "" }], { q1: "o1" });
    expect(r.score).toBe(0);
    expect(r.passed).toBe(false);
  });
  it("uses the quiz's own pass mark", () => {
    const keys = [
      { questionId: "a", correctOptionId: "1" },
      { questionId: "b", correctOptionId: "2" },
    ];
    expect(scoreQuiz(keys, { a: "1", b: "x" }, 50).passed).toBe(true);
    expect(scoreQuiz(keys, { a: "1", b: "x" }, 80).passed).toBe(false);
  });
  it("a scenario step with several safe choices accepts any of them", () => {
    const steps = [{ stepId: "s1", safeChoiceIds: ["c1", "c2"] }];
    expect(scoreScenario(steps, { s1: "c2" }).safeChoices).toBe(1);
    expect(scoreScenario(steps, { s1: "c3" }).safeChoices).toBe(0);
  });
});
