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

/** Registration is complete when the question is answered, and described after Yes. The CRD number never blocks it. */
export function isRegistrationComplete(details: OnboardingDetails): boolean {
  if (details.hasOutsideActivities) return areFilledIn(details, ["outsideActivities"]);
  return details.hasOutsideActivities === false;
}

/** Returns the steps with nothing missing. */
export function getCompleteSteps(details: OnboardingDetails): StepId[] {
  const completeSteps: StepId[] = [];
  if (isIdentityComplete(details)) completeSteps.push("identity");
  if (isRegistrationComplete(details)) completeSteps.push("registration");
  return completeSteps;
}
