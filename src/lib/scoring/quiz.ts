// Pure scoring logic (no database, no React) so it can be unit-tested easily.
// A Server Action loads the correct options from the database, calls scoreQuiz(),
// and saves the result. The browser never receives the correct answers beforehand.

export interface QuizQuestionKey {
  questionId: string;
  correctOptionId: string;
}

export interface QuestionResult {
  questionId: string;
  selectedOptionId: string | null;
  correctOptionId: string;
  isCorrect: boolean;
}

export interface QuizScore {
  score: number;
  totalQuestions: number;
  /** whole number 0-100 */
  percentage: number;
  passed: boolean;
  results: QuestionResult[];
}

/**
 * @param answers  map of questionId -> selected optionId (missing = not answered = wrong)
 * @param passPercentage  pass mark, default 60 (requirement FR-QUIZ-04)
 */
export function scoreQuiz(
  questions: QuizQuestionKey[],
  answers: Record<string, string | undefined>,
  passPercentage = 60,
): QuizScore {
  const results = questions.map((q) => {
    const selected = answers[q.questionId] ?? null;
    return {
      questionId: q.questionId,
      selectedOptionId: selected,
      correctOptionId: q.correctOptionId,
      isCorrect: selected !== null && selected === q.correctOptionId,
    };
  });

  const score = results.filter((r) => r.isCorrect).length;
  const totalQuestions = questions.length;
  const percentage = totalQuestions === 0 ? 0 : Math.round((score / totalQuestions) * 100);

  return {
    score,
    totalQuestions,
    percentage,
    passed: totalQuestions > 0 && percentage >= passPercentage,
    results,
  };
}
