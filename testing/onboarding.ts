import { getDocumentStates } from "@/lib/documents/rules";
import { getMissing } from "@/lib/onboarding/missing";
import type { OnboardingDetails, OnboardingState } from "@/lib/onboarding/types";

/** The details of an advisor who saved only an email. */
export const EMAIL_ONLY_DETAILS: OnboardingDetails = {
  email: "ana@example.com",
  legalName: null,
  dateOfBirth: null,
  street: null,
  city: null,
  state: null,
  zipCode: null,
  crdNumber: null,
  hasOutsideActivities: null,
  outsideActivities: null,
  isMoving: null,
  previousFirm: null,
  lastDay: null,
  custodian: null,
};

/** Every detail of the Identity step. */
export const COMPLETE_IDENTITY = {
  email: "ana@example.com",
  legalName: "Ana Souza",
  dateOfBirth: "1990-05-20",
  street: "12 Main Street",
  city: "New York",
  state: "NY",
  zipCode: "10001",
};

/** Every detail that a form shows, for an advisor who is moving. */
export const COMPLETE_DETAILS: OnboardingDetails = {
  ...COMPLETE_IDENTITY,
  crdNumber: "1234567",
  hasOutsideActivities: true,
  outsideActivities: "Teaches a weekend class",
  isMoving: true,
  previousFirm: "Example Wealth",
  lastDay: "2026-12-18",
  custodian: "schwab",
};

/** A saved draft with only an email. */
export const DRAFT_STATE: OnboardingState = {
  details: EMAIL_ONLY_DETAILS,
  currentStep: "identity",
  completeSteps: [],
  missing: getMissing(EMAIL_ONLY_DETAILS, getDocumentStates(EMAIL_ONLY_DETAILS, [])),
  documents: getDocumentStates(EMAIL_ONLY_DETAILS, []),
  savedAt: "2026-12-28T21:14:00.000Z",
  submittedAt: null,
  status: "draft",
  lastUpdate: null,
};

/** A saved draft with these details, and none of its documents yet. */
export function createDraft(details: Partial<OnboardingDetails>): OnboardingState {
  const allDetails = { ...EMAIL_ONLY_DETAILS, ...details };
  const documents = getDocumentStates(allDetails, []);
  return {
    ...DRAFT_STATE,
    details: allDetails,
    documents,
    missing: getMissing(allDetails, documents),
  };
}
