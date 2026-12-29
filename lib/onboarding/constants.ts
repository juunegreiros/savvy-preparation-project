import { DOCUMENT_TYPES, type DocumentStatus } from "../documents/constants";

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

export const CUSTODIAN_IDS = ["schwab", "fidelity"] as const;

/** The custodians Savvy works with, as the options of a dropdown. */
export const CUSTODIANS: {
  value: (typeof CUSTODIAN_IDS)[number];
  label: string;
}[] = [
  { value: "schwab", label: "Schwab" },
  { value: "fidelity", label: "Fidelity" },
];

/** Returns the name of a custodian as a person reads it. */
export function getCustodianName(id: (typeof CUSTODIAN_IDS)[number]): string {
  return CUSTODIANS.find(({ value }) => value === id)?.label ?? id;
}

/** The key of the onboarding in the browser's cache. */
export const ONBOARDING_KEYS = { all: ["onboarding"] } as const;

/** The details that the advisor can still correct after the submit. */
export const CORRECTABLE_DETAILS = [
  "legalName",
  "dateOfBirth",
  "street",
  "city",
  "state",
  "zipCode",
  "crdNumber",
] as const;

/** The limits of the details. */
export const LIMITS = {
  emailLength: 254,
  textLength: 200,
  crdNumberLength: 10,
  minimumAge: 18,
  firstYear: 1900,
} as const;

/** What a person reads under a field with a wrong value. */
export const FIELD_MESSAGES = {
  email: "Enter an email like name@example.com",
  emailUsed: "This email already has an onboarding",
  tooLong: "This text is too long",
  date: "Enter a valid date",
  futureDate: "The date of birth can’t be in the future",
  tooYoung: `You must be ${LIMITS.minimumAge} or older`,
  zipCode: "Enter a ZIP code like 10001 or 10001-1234",
  crdNumber: "Enter only numbers",
} as const;

/** The texts of the stepper. */
export const STEPPER = {
  label: "Onboarding steps",
  complete: "Complete",
} as const;

/** The texts of the buttons of a step. */
export const STEP_ACTIONS = {
  back: "Back",
  save: "Save",
  saveAndContinue: "Save and continue",
} as const;

/** The texts of the message that shows when saving fails. */
export const SAVE_FAILED = {
  title: "We couldn’t save",
  description: "Your answers are still here. Check your connection and try again.",
  tryAgain: "Try again",
} as const;

/** The texts of the message that shows when another tab already did the first save. */
export const PAGE_OUTDATED = {
  title: "This page is out of date",
  description: "Reload it to continue. What you typed since the last save will be lost.",
  reload: "Reload",
} as const;

/** The texts of a page whose data didn't load. */
export const LOAD_FAILED = {
  description: "We couldn’t load your onboarding. What you saved is safe.",
  tryAgain: "Try again",
} as const;

/** What a screen reader says while a step loads. */
export const LOADING_STEP = "Loading your answers";

/** Everything that can be missing: the details that are required, and the documents. */
export const MISSING_NAMES = [
  "legalName",
  "dateOfBirth",
  "street",
  "city",
  "state",
  "zipCode",
  "hasOutsideActivities",
  "outsideActivities",
  "isMoving",
  "previousFirm",
  "lastDay",
  "custodian",
  ...DOCUMENT_TYPES,
] as const;

/** What the advisor has to do for each thing that is missing. */
export const MISSING_TEXTS: Record<(typeof MISSING_NAMES)[number], string> = {
  legalName: "Add your legal name",
  dateOfBirth: "Add your date of birth",
  street: "Add your street address",
  city: "Add your city",
  state: "Add your state",
  zipCode: "Add your ZIP code",
  hasOutsideActivities: "Say if you have business activities outside Savvy",
  outsideActivities: "Describe your activity outside Savvy",
  isMoving: "Say if you are moving from another firm",
  previousFirm: "Add your previous firm",
  lastDay: "Add your last day at your previous firm",
  custodian: "Choose your custodian",
  photo_id: "Upload your photo ID",
  outside_activities_form: "Upload your outside business activities form",
  form_u4: "Sign Form U4",
  previous_firm_agreement: "Upload the agreement with your previous firm",
  custodian_package: "Sign the custodian package",
};

/** The texts of the Review step. */
export const REVIEW = {
  complete: "Complete",
  submit: "Submit",
  getMissingTitle: (count: number) =>
    count === 1 ? "1 thing is missing" : `${count} things are missing`,
  getMissingCount: (count: number) => `${count} missing`,
} as const;

/** The addresses of the pages that are not a step. Home and Document Manager open only after the submit. */
export const PAGES = { start: "/", home: "/home", documents: "/documents" } as const;

/** The name in the address of Document Manager that says which document is open. */
export const OPEN_DOCUMENT_PARAMETER = "open";

/** Returns the address that opens one document. */
export function getDocumentUrl(key: string): string {
  return `${PAGES.documents}?${OPEN_DOCUMENT_PARAMETER}=${encodeURIComponent(key)}`;
}

export const ONBOARDING_STATUSES = ["draft", "in_review", "action_needed", "complete"] as const;

export type OnboardingStatus = (typeof ONBOARDING_STATUSES)[number];

/** What a person reads for each status. */
export const ONBOARDING_STATUS_LABELS: Record<OnboardingStatus, string> = {
  draft: "Draft",
  in_review: "In review",
  action_needed: "Action needed",
  complete: "Complete",
};

/** The links in the bar at the top, after the submit. */
export const NAVIGATION = { label: "Pages", home: "Home", documents: "Document Manager" } as const;

/** The texts of Home. */
export const HOME = {
  loading: "Loading your onboarding",
  title: "Onboarding status",
  submitted: "Submitted",
  lastUpdate: "Last update",
  fix: "Fix",
  getGreeting: (firstName: string) => `Hello, ${firstName}`,
} as const;

/** What Home says under the status. */
export function getStatusText(status: OnboardingStatus, problemCount: number): string {
  if (status === "complete") return "All your documents are done.";
  if (status !== "action_needed") return "We are validating your documents. Nothing to do for now.";
  return problemCount === 1
    ? "1 document needs your action."
    : `${problemCount} documents need your action.`;
}

/** What happened to a document, after its name. */
export const DOCUMENT_UPDATES: Record<DocumentStatus, string> = {
  needed: "is needed",
  uploaded: "was uploaded",
  checking: "is being validated",
  needs_fix: "needs a fix",
  verified: "was verified",
  signed: "was signed",
};

/** How long the success message stays before it opens Home by itself. */
export const OPEN_HOME_AFTER_MILLISECONDS = 5000;

/** The message after a submit. */
export const SUBMITTED = {
  title: "Your onboarding was submitted",
  description:
    "We are validating your documents now. If something needs a fix, you will see it on Home and in Document Manager.",
  goHome: "Go to home",
} as const;

/** The message when a submit fails. */
export const SUBMIT_FAILED = {
  title: "We couldn’t send it",
  description: "Your draft is saved.",
  tryAgain: "Try again",
} as const;

/** The message when the server finds something missing that this page did not know about. */
export const SUBMIT_REFUSED = {
  title: "Something is missing",
  description: "The list at the top of the page says what. Your draft is saved.",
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
