// Badge rules as a pure function (see DATABASE_DESIGN.md, table "badges").
// The Server Action gathers a learner's numbers, calls this, and saves the new badges.

export type BadgeRuleType =
  | "lessons_completed"
  | "scenarios_completed"
  | "quizzes_passed"
  | "category_completed"
  | "perfect_quiz";

export interface BadgeRule {
  id: string;
  ruleType: BadgeRuleType;
  ruleValue: number;
  /** only for category_completed */
  categoryId?: string | null;
}

export interface LearnerStats {
  completedLessons: number;
  /** different scenarios finished at least once */
  completedScenarios: number;
  /** different quizzes passed at least once */
  passedQuizzes: number;
  /** attempts with 100% */
  perfectQuizzes: number;
  /** per category: how many published lessons exist and how many the learner finished */
  categories: Record<string, { completed: number; total: number }>;
}

function isEarned(rule: BadgeRule, stats: LearnerStats): boolean {
  switch (rule.ruleType) {
    case "lessons_completed":
      return stats.completedLessons >= rule.ruleValue;
    case "scenarios_completed":
      return stats.completedScenarios >= rule.ruleValue;
    case "quizzes_passed":
      return stats.passedQuizzes >= rule.ruleValue;
    case "perfect_quiz":
      return stats.perfectQuizzes >= rule.ruleValue;
    case "category_completed": {
      const c = rule.categoryId ? stats.categories[rule.categoryId] : undefined;
      return !!c && c.total > 0 && c.completed >= c.total;
    }
  }
}

/** Ids of badges the learner has now earned but does not have yet. */
export function newlyEarnedBadges(
  rules: BadgeRule[],
  stats: LearnerStats,
  alreadyEarned: ReadonlySet<string>,
): string[] {
  return rules.filter((r) => !alreadyEarned.has(r.id) && isEarned(r, stats)).map((r) => r.id);
}
