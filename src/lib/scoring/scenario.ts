export interface ScenarioStepKey {
  stepId: string;
  /** ids of the choices marked "safe" for this step */
  safeChoiceIds: string[];
}

export interface ScenarioScore {
  safeChoices: number;
  totalSteps: number;
}

/** Count the steps where the learner picked a safe choice. `picks` maps stepId -> choiceId. */
export function scoreScenario(
  steps: ScenarioStepKey[],
  picks: Record<string, string | undefined>,
): ScenarioScore {
  const safeChoices = steps.filter((s) => {
    const pick = picks[s.stepId];
    return pick !== undefined && s.safeChoiceIds.includes(pick);
  }).length;
  return { safeChoices, totalSteps: steps.length };
}
