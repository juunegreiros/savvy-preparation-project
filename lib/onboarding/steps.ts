/** The ids of the five steps, in order. */
export const STEP_IDS = ["identity", "registration", "transition", "documents", "review"] as const;

export type StepId = (typeof STEP_IDS)[number];

export type Step = {
  id: StepId;
  /** The name in the stepper. */
  name: string;
  /** The title of the page. */
  title: string;
  url: string;
};

/** The five steps of the onboarding, in order. */
export const STEPS: readonly Step[] = [
  {
    id: "identity",
    name: "Identity",
    title: "Your identity",
    url: "/onboarding/identity",
  },
  {
    id: "registration",
    name: "Registration and compliance",
    title: "Registration and compliance",
    url: "/onboarding/registration",
  },
  {
    id: "transition",
    name: "Transition",
    title: "Transition",
    url: "/onboarding/transition",
  },
  {
    id: "documents",
    name: "Documents",
    title: "Your documents",
    url: "/onboarding/documents",
  },
  { id: "review", name: "Review", title: "Review and submit", url: "/onboarding/review" },
];

/** Returns the step with this id. */
export function getStep(id: StepId): Step {
  return STEPS[STEP_IDS.indexOf(id)];
}

/** Returns the step before this one, or undefined for the first one. */
export function getPreviousStep(id: StepId): Step | undefined {
  return STEPS[STEP_IDS.indexOf(id) - 1];
}

/** Returns the id of the step that "Save and continue" opens. The last step has no other one after it. */
export function getContinueTarget(id: StepId): StepId {
  return STEP_IDS[STEP_IDS.indexOf(id) + 1] ?? id;
}
