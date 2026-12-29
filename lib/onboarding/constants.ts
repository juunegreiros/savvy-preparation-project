/** The address of the first step. "Sign up" opens it. */
export const FIRST_STEP_URL = "/onboarding/identity";

/** The texts of the initial screen. */
export const INITIAL_SCREEN = {
  title: "Join Savvy as an advisor",
  description:
    "Tell us about yourself, add your documents and sign your forms. You can save and come back at any time.",
  checklistTitle: "What to have ready",
  checklist: [
    "Your photo ID, as a PDF",
    "Your CRD number, if you have one",
    "The name of your previous firm, your last day there and your agreement with it, if you are moving",
    "A form for your outside business activities, if you have any",
  ],
  signUp: "Sign up",
} as const;
