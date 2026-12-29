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

/** The answers of a yes or no question, as a form holds them. */
export const ANSWER = { yes: "yes", no: "no" } as const;

/** The custodians Savvy works with. */
export const CUSTODIANS = [
  { value: "schwab", label: "Schwab" },
  { value: "fidelity", label: "Fidelity" },
] as const;

/** The texts of the stepper. */
export const STEPPER = { label: "Onboarding steps", complete: "Complete" } as const;

/** The texts of the buttons of a step. */
export const STEP_ACTIONS = {
  back: "Back",
  save: "Save",
  saveAndContinue: "Save and continue",
} as const;

/** The texts of the Identity form. */
export const IDENTITY_FORM = {
  email: "Email",
  legalName: "Legal name, as on your photo ID",
  dateOfBirth: "Date of birth",
  street: "Street address",
  city: "City",
  state: "State",
  zipCode: "ZIP code",
} as const;

/** The texts of the Registration and compliance form. */
export const REGISTRATION_FORM = {
  intro:
    "This is your registration with the state regulators, under Savvy. We use these answers to prepare your Form U4.",
  crdNumber: "CRD number",
  crdNumberHint: "If you are new, leave it empty. You get one when you register.",
  hasOutsideActivities: "Do you have any business activities outside Savvy?",
  yes: "Yes",
  no: "No",
  outsideActivities: "Describe the activity",
} as const;

/** The texts of the Transition form. */
export const TRANSITION_FORM = {
  isMoving: "Are you moving from another firm?",
  yes: "Yes",
  no: "No, I am starting as an advisor",
  previousFirm: "Previous firm",
  lastDay: "Last day there",
  custodian: "Custodian",
  custodianHint:
    "The company that will hold your clients’ money and investments. Savvy works with Schwab and Fidelity.",
  chooseCustodian: "Choose one",
} as const;
