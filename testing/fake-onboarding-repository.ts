import { DETAILS_CHANGED } from "@/lib/documents/constants";
import type { OnboardingRecord, OnboardingRepository } from "@/lib/onboarding/repository";

import { savedDocuments } from "./fake-document-repository";
import { EMAIL_ONLY_DETAILS } from "./onboarding";

/** The saved onboardings of a test, by the id of the advisor. */
export const savedOnboardings = new Map<string, OnboardingRecord>();

/** Saves an onboarding for a test, and returns the id of its advisor. */
export function addOnboarding(details: Partial<OnboardingRecord["details"]> = {}): string {
  const advisorId = crypto.randomUUID();
  savedOnboardings.set(advisorId, {
    advisorId,
    details: { ...EMAIL_ONLY_DETAILS, ...details },
    currentStep: "documents",
    savedAt: new Date(),
    submittedAt: null,
  });
  return advisorId;
}

/** Never thrown here: the tests that save details have their own repository. */
export class EmailUsedError extends Error {}
export class AlreadySubmittedError extends Error {}

/** What the routes of the documents and of the submit need. */
export const onboardingRepository: Pick<OnboardingRepository, "find" | "correct" | "submit"> = {
  find: async (advisorId) => savedOnboardings.get(advisorId) ?? null,

  correct: async (advisorId, { details, formsToSignAgain }) => {
    const onboarding = { ...savedOnboardings.get(advisorId)!, details };
    savedOnboardings.set(advisorId, onboarding);
    savedDocuments
      .filter((document) => document.advisorId === advisorId && document.status === "signed")
      .filter(({ type }) => formsToSignAgain.some((form) => form === type))
      .forEach((document) => Object.assign(document, { issueCode: DETAILS_CHANGED }));
    return onboarding;
  },

  submit: async (advisorId, findDocumentsToCheck) => {
    const onboarding = savedOnboardings.get(advisorId);
    if (!onboarding || onboarding.submittedAt) return [];
    const documents = savedDocuments.filter((document) => document.advisorId === advisorId);
    const toCheck = findDocumentsToCheck(onboarding, documents);
    if (!toCheck) return [];

    savedOnboardings.set(advisorId, { ...onboarding, submittedAt: new Date() });
    const checked = documents.filter(({ id }) => toCheck.includes(id));
    checked.forEach((document) => Object.assign(document, { status: "checking" }));
    return checked;
  },
};
