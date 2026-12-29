import { FORM_TYPES, type DocumentType, type FormType } from "@/lib/documents/constants";
import type { StepId } from "@/lib/onboarding/steps";
import type { OnboardingDetails } from "@/lib/onboarding/types";

type DetailName = keyof OnboardingDetails;

type StepDetails = {
  /** The step where the advisor fills in these details. */
  stepId: StepId;
  names: DetailName[];
};

const IDENTITY_DETAILS: StepDetails = {
  stepId: "identity",
  names: ["legalName", "dateOfBirth", "street", "city", "state", "zipCode"],
};

/** The details that each form shows, in the order of the steps. */
const FORM_DETAILS: Record<FormType, StepDetails[]> = {
  form_u4: [
    IDENTITY_DETAILS,
    {
      stepId: "registration",
      names: ["crdNumber", "hasOutsideActivities", "outsideActivities"],
    },
  ],
  custodian_package: [
    IDENTITY_DETAILS,
    { stepId: "transition", names: ["previousFirm", "custodian"] },
  ],
};

/** Says if a document is a form that the app makes. The others are files that the advisor uploads. */
export function isForm(type: DocumentType): type is FormType {
  return FORM_TYPES.some((formType) => formType === type);
}

function isMissing(name: DetailName, details: OnboardingDetails): boolean {
  // A new advisor has no CRD number yet. The form then says so.
  if (name === "crdNumber") return false;
  if (name === "outsideActivities" && !details.hasOutsideActivities) return false;
  return details[name] === null;
}

/** Returns the first step with an empty detail that the form shows. It is null for a complete form, and for a document that is not a form. */
export function getMissingStep(type: DocumentType, details: OnboardingDetails): StepId | null {
  if (!isForm(type)) return null;
  const step = FORM_DETAILS[type].find(({ names }) =>
    names.some((name) => isMissing(name, details)),
  );
  return step?.stepId ?? null;
}

/** Returns the values that the form shows, always in the same order. */
export function getShownValues(type: FormType, details: OnboardingDetails) {
  return FORM_DETAILS[type].flatMap(({ names }) => names.map((name) => details[name]));
}

/** Returns the forms that show a detail that changed. */
export function getFormsToSignAgain(
  before: OnboardingDetails,
  after: OnboardingDetails,
): FormType[] {
  return FORM_TYPES.filter((type) => {
    const newValues = getShownValues(type, after);
    return getShownValues(type, before).some((value, index) => value !== newValues[index]);
  });
}
