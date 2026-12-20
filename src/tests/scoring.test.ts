import { describe, expect, it } from "vitest";
import { percentComplete } from "@/lib/scoring/progress";
import { scoreQuiz } from "@/lib/scoring/quiz";
import { scoreScenario } from "@/lib/scoring/scenario";

const questions = [
  { questionId: "q1", correctOptionId: "a" },
  { questionId: "q2", correctOptionId: "b" },
  { questionId: "q3", correctOptionId: "c" },
  { questionId: "q4", correctOptionId: "d" },
  { questionId: "q5", correctOptionId: "e" },
];

describe("scoreQuiz", () => {
  it("scores a perfect attempt as 100% and passed", () => {
    const r = scoreQuiz(questions, { q1: "a", q2: "b", q3: "c", q4: "d", q5: "e" });
    expect(r).toMatchObject({ score: 5, totalQuestions: 5, percentage: 100, passed: true });
  });

  it("counts unanswered questions as wrong", () => {
    const r = scoreQuiz(questions, { q1: "a" });
    expect(r.score).toBe(1);
    expect(r.results.find((x) => x.questionId === "q2")).toMatchObject({
      selectedOptionId: null,
      isCorrect: false,
    });
  });

  it("passes exactly at the pass mark (60% of 5 = 3 correct)", () => {
    expect(scoreQuiz(questions, { q1: "a", q2: "b", q3: "c" }).passed).toBe(true);
    expect(scoreQuiz(questions, { q1: "a", q2: "b" }).passed).toBe(false);
  });

  it("respects a custom pass mark", () => {
    expect(scoreQuiz(questions, { q1: "a", q2: "b", q3: "c" }, 80).passed).toBe(false);
  });

  it("never passes an empty quiz and does not divide by zero", () => {
    expect(scoreQuiz([], {})).toMatchObject({ percentage: 0, passed: false });
  });

  it("ignores answers for questions that are not in the quiz", () => {
    expect(scoreQuiz(questions, { q1: "a", zzz: "x" }).score).toBe(1);
  });
});

describe("scoreScenario", () => {
  const steps = [
    { stepId: "s1", safeChoiceIds: ["c2"] },
    { stepId: "s2", safeChoiceIds: ["c5"] },
    { stepId: "s3", safeChoiceIds: ["c7", "c8"] },
  ];
  it("counts the steps where a safe choice was picked", () => {
    expect(scoreScenario(steps, { s1: "c2", s2: "c4", s3: "c8" })).toEqual({
      safeChoices: 2,
      totalSteps: 3,
    });
  });
  it("counts a skipped step as not safe", () => {
    expect(scoreScenario(steps, { s1: "c2" })).toEqual({ safeChoices: 1, totalSteps: 3 });
  });
});

describe("percentComplete", () => {
  it("rounds and handles an empty total", () => {
    expect(percentComplete(1, 3)).toBe(33);
    expect(percentComplete(0, 0)).toBe(0);
    expect(percentComplete(5, 3)).toBe(100);
  });
});
