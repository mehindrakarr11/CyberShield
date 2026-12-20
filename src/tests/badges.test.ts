import { describe, expect, it } from "vitest";
import { newlyEarnedBadges, type BadgeRule, type LearnerStats } from "@/lib/scoring/badges";

const rules: BadgeRule[] = [
  { id: "first_lesson", ruleType: "lessons_completed", ruleValue: 1 },
  { id: "scenario_starter", ruleType: "scenarios_completed", ruleValue: 1 },
  { id: "quiz_pass", ruleType: "quizzes_passed", ruleValue: 1 },
  { id: "perfect", ruleType: "perfect_quiz", ruleValue: 1 },
  { id: "cat_otp", ruleType: "category_completed", ruleValue: 1, categoryId: "otp" },
];

const none: LearnerStats = {
  completedLessons: 0,
  completedScenarios: 0,
  passedQuizzes: 0,
  perfectQuizzes: 0,
  categories: {},
};

describe("newlyEarnedBadges", () => {
  it("awards nothing to a brand-new learner", () => {
    expect(newlyEarnedBadges(rules, none, new Set())).toEqual([]);
  });

  it("awards the first-lesson badge after one lesson", () => {
    expect(newlyEarnedBadges(rules, { ...none, completedLessons: 1 }, new Set())).toEqual([
      "first_lesson",
    ]);
  });

  it("does not award a badge twice", () => {
    expect(
      newlyEarnedBadges(rules, { ...none, completedLessons: 3 }, new Set(["first_lesson"])),
    ).toEqual([]);
  });

  it("awards a category badge only when every lesson in that category is done", () => {
    const partial = { ...none, categories: { otp: { completed: 1, total: 2 } } };
    const done = { ...none, categories: { otp: { completed: 2, total: 2 } } };
    expect(newlyEarnedBadges(rules, partial, new Set())).toEqual([]);
    expect(newlyEarnedBadges(rules, done, new Set())).toEqual(["cat_otp"]);
  });

  it("does not award a category badge for an empty category", () => {
    expect(
      newlyEarnedBadges(
        rules,
        { ...none, categories: { otp: { completed: 0, total: 0 } } },
        new Set(),
      ),
    ).toEqual([]);
  });

  it("can award several badges at once", () => {
    const stats = { ...none, completedLessons: 1, passedQuizzes: 1, perfectQuizzes: 1 };
    expect(newlyEarnedBadges(rules, stats, new Set()).sort()).toEqual([
      "first_lesson",
      "perfect",
      "quiz_pass",
    ]);
  });
});
