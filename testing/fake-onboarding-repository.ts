import type { OnboardingRecord, OnboardingRepository } from "@/lib/onboarding/repository";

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

/** Only what the routes of the documents need: reading an onboarding. */
export const onboardingRepository: Pick<OnboardingRepository, "find"> = {
  find: async (advisorId) => savedOnboardings.get(advisorId) ?? null,
};
