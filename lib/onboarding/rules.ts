import type { StepId } from "./steps";
import type { OnboardingDetails } from "./types";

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

/** Returns the steps with nothing missing. */
export function getCompleteSteps(details: OnboardingDetails): StepId[] {
  const completeSteps: StepId[] = [];
  if (isIdentityComplete(details)) completeSteps.push("identity");
  return completeSteps;
}
