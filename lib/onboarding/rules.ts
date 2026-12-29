import { areDocumentsComplete } from "@/lib/documents/rules";
import type { DocumentState } from "@/lib/documents/types";

import type { StepId } from "./steps";
import type { OnboardingDetails, OnboardingState } from "./types";

/** Says if every one of these details is filled in. A saved detail is always valid. */
function areFilledIn(details: OnboardingDetails, names: (keyof OnboardingDetails)[]): boolean {
  return names.every((name) => details[name] !== null);
}

/** Identity is complete when every detail in it is filled in. */
export function isIdentityComplete(details: OnboardingDetails): boolean {
  return areFilledIn(details, [
    "email",
    "legalName",
    "dateOfBirth",
    "street",
    "city",
    "state",
    "zipCode",
  ]);
}

/** Registration is complete when the question is answered, and described after Yes. The CRD number never blocks it. */
export function isRegistrationComplete(details: OnboardingDetails): boolean {
  if (details.hasOutsideActivities) return areFilledIn(details, ["outsideActivities"]);
  return details.hasOutsideActivities === false;
}

/** Transition is complete with No, or with Yes and the three details of the move. */
export function isTransitionComplete(details: OnboardingDetails): boolean {
  if (details.isMoving) return areFilledIn(details, ["previousFirm", "lastDay", "custodian"]);
  return details.isMoving === false;
}

/** Returns the steps with nothing missing. */
export function getCompleteSteps(details: OnboardingDetails, documents: DocumentState[]): StepId[] {
  const completeSteps: StepId[] = [];
  if (isIdentityComplete(details)) completeSteps.push("identity");
  if (isRegistrationComplete(details)) completeSteps.push("registration");
  if (isTransitionComplete(details)) completeSteps.push("transition");
  if (areDocumentsComplete(documents)) completeSteps.push("documents");
  return completeSteps;
}

/** Returns the state with a new version of one document. Everything else stays, except the complete steps, which depend on it. */
export function replaceDocument(state: OnboardingState, saved: DocumentState): OnboardingState {
  const documents = state.documents.map((document) =>
    document.type === saved.type ? saved : document,
  );
  return { ...state, documents, completeSteps: getCompleteSteps(state.details, documents) };
}
