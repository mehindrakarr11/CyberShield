import { describe, expect, it } from "vitest";
import {
  buildLearnerStats,
  nextLesson,
  recentActivity,
  scoreSeries,
  summarizeProgress,
  type ProgressInput,
} from "@/lib/progress/calc";
import { newlyEarnedBadges, type BadgeRule } from "@/lib/scoring/badges";

// Two topics. Topic A: lessons a1, a2, scenario sa, quiz qa. Topic B: lesson b1, quiz qb.
const base = (over: Partial<ProgressInput> = {}): ProgressInput => ({
  lessons: [
    { id: "a1", category_id: "A" },
    { id: "a2", category_id: "A" },
    { id: "b1", category_id: "B" },
  ],
  scenarios: [{ id: "sa", category_id: "A" }],
  quizzes: [
    { id: "qa", category_id: "A" },
    { id: "qb", category_id: "B" },
  ],
  completedLessonIds: new Set<string>(),
  scenarioAttempts: [],
  quizAttempts: [],
  ...over,
});

describe("summarizeProgress", () => {
  it("is all zeros for a new learner and never divides by zero", () => {
    const s = summarizeProgress(base(), ["A", "B"]);
    expect(s.lessons).toEqual({ done: 0, total: 3, percent: 0 });
    const empty = summarizeProgress(base({ lessons: [], scenarios: [], quizzes: [] }), ["A"]);
    expect(empty.lessons.percent).toBe(0);
    expect(empty.categories[0].lessons).toEqual({ done: 0, total: 0, percent: 0 });
  });
  it("matches a manual count", () => {
    const s = summarizeProgress(
      base({
        completedLessonIds: new Set(["a1", "b1"]),
        scenarioAttempts: [{ scenario_id: "sa" }, { scenario_id: "sa" }], // played twice = one scenario
        quizAttempts: [
          { quiz_id: "qa", passed: false, percentage: 33 },
          { quiz_id: "qa", passed: true, percentage: 67 },
          { quiz_id: "qb", passed: false, percentage: 0 },
        ],
      }),
      ["A", "B"],
    );
    expect(s.lessons).toEqual({ done: 2, total: 3, percent: 67 });
    expect(s.scenarios).toEqual({ done: 1, total: 1, percent: 100 });
    expect(s.quizzes).toEqual({ done: 1, total: 2, percent: 50 }); // only passed quizzes count
    expect(s.categories[0].lessons).toEqual({ done: 1, total: 2, percent: 50 });
    expect(s.categories[1].lessons).toEqual({ done: 1, total: 1, percent: 100 });
    expect(s.categories[1].quizzes).toEqual({ done: 0, total: 1, percent: 0 });
  });
  it("ignores progress on lessons that are no longer published", () => {
    const s = summarizeProgress(base({ completedLessonIds: new Set(["gone", "a1"]) }), ["A"]);
    expect(s.lessons.done).toBe(1);
  });
});

describe("buildLearnerStats", () => {
  it("counts distinct scenarios and quizzes, and perfect attempts", () => {
    const stats = buildLearnerStats(
      base({
        completedLessonIds: new Set(["a1", "a2"]),
        scenarioAttempts: [{ scenario_id: "sa" }, { scenario_id: "sa" }, { scenario_id: "old" }],
        quizAttempts: [
          { quiz_id: "qa", passed: true, percentage: 100 },
          { quiz_id: "qa", passed: true, percentage: 100 },
          { quiz_id: "qb", passed: false, percentage: 20 },
        ],
      }),
    );
    expect(stats.completedLessons).toBe(2);
    expect(stats.completedScenarios).toBe(2); // sa and an archived one still count: badges are never taken away
    expect(stats.passedQuizzes).toBe(1);
    expect(stats.perfectQuizzes).toBe(2);
    expect(stats.categories).toEqual({
      A: { completed: 2, total: 2 },
      B: { completed: 0, total: 1 },
    });
  });
});

describe("badges are awarded exactly once", () => {
  const rules: BadgeRule[] = [
    { id: "first", ruleType: "lessons_completed", ruleValue: 1 },
    { id: "catA", ruleType: "category_completed", ruleValue: 1, categoryId: "A" },
  ];
  it("awards on the first lesson, not again on the second", () => {
    const earned = new Set<string>();
    const after1 = buildLearnerStats(base({ completedLessonIds: new Set(["a1"]) }));
    const first = newlyEarnedBadges(rules, after1, earned);
    expect(first).toEqual(["first"]);
    first.forEach((id) => earned.add(id));

    const after2 = buildLearnerStats(base({ completedLessonIds: new Set(["a1", "a2"]) }));
    expect(newlyEarnedBadges(rules, after2, earned)).toEqual(["catA"]);
    const again = buildLearnerStats(base({ completedLessonIds: new Set(["a1", "a2", "b1"]) }));
    [...newlyEarnedBadges(rules, after2, earned)].forEach((id) => earned.add(id));
    expect(newlyEarnedBadges(rules, again, earned)).toEqual([]);
  });
});

describe("nextLesson", () => {
  const lessons = [
    { id: "b1", category_id: "B" },
    { id: "a1", category_id: "A" },
    { id: "a2", category_id: "A" },
  ];
  it("follows topic order, then lesson order inside a topic", () => {
    expect(nextLesson(["A", "B"], lessons, new Set())?.id).toBe("a1");
    expect(nextLesson(["A", "B"], lessons, new Set(["a1"]))?.id).toBe("a2");
    expect(nextLesson(["A", "B"], lessons, new Set(["a1", "a2"]))?.id).toBe("b1");
    expect(nextLesson(["B", "A"], lessons, new Set())?.id).toBe("b1");
  });
  it("returns null when everything is finished or there are no lessons", () => {
    expect(nextLesson(["A", "B"], lessons, new Set(["a1", "a2", "b1"]))).toBeNull();
    expect(nextLesson(["A"], [], new Set())).toBeNull();
  });
  it("skips lessons of unknown topics", () => {
    expect(nextLesson(["A"], [{ id: "x", category_id: "Z" }], new Set())).toBeNull();
  });
});

describe("recentActivity", () => {
  const input = {
    categories: [{ id: "A", slug: "otp" }],
    lessons: [
      { id: "a1", category_id: "A", slug: "l1", title: { en: "Lesson 1" } },
      { id: "a2", category_id: "A", slug: "l2", title: { en: "Lesson 2" } },
    ],
    lessonCompletions: [
      { lesson_id: "a1", completed_at: "2027-01-01T10:00:00Z" },
      { lesson_id: "a2", completed_at: null }, // started, not completed
      { lesson_id: "gone", completed_at: "2027-01-05T10:00:00Z" },
    ],
    scenarios: [{ id: "sa", slug: "sms", title: { en: "SMS" } }],
    scenarioAttempts: [{ scenario_id: "sa", completed_at: "2027-01-03T10:00:00Z" }],
    quizzes: [{ id: "qa", slug: "otp-quiz", title: { en: "OTP quiz" } }],
    quizAttempts: [
      { id: "att1", quiz_id: "qa", percentage: 67, submitted_at: "2027-01-04T10:00:00Z" },
      { id: "att2", quiz_id: "archived", percentage: 50, submitted_at: "2027-01-06T10:00:00Z" },
    ],
  };
  it("lists completed lessons, scenarios and quizzes, newest first, with page paths", () => {
    const items = recentActivity(input);
    expect(items.map((i) => i.kind)).toEqual(["quiz", "scenario", "lesson"]);
    expect(items[0]).toMatchObject({ path: "/quizzes/otp-quiz/result/att1", percent: 67 });
    expect(items[2].path).toBe("/learn/otp/l1");
  });
  it("cuts the list to the limit", () => {
    expect(recentActivity(input, 2)).toHaveLength(2);
  });
});

describe("scoreSeries", () => {
  it("orders attempts by time and numbers them", () => {
    const s = scoreSeries([
      { percentage: 80, submitted_at: "2027-01-02T00:00:00Z" },
      { percentage: 40, submitted_at: "2027-01-01T00:00:00Z" },
    ]);
    expect(s.map((p) => [p.attempt, p.percent])).toEqual([
      [1, 40],
      [2, 80],
    ]);
  });
  it("is empty without attempts", () => {
    expect(scoreSeries([])).toEqual([]);
  });
});
