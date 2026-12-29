import { STEP_IDS, type StepId } from "./steps";
import type { MissingItem } from "./types";

/** Returns the steps with nothing missing. Review has nothing to fill in, so it is never one of them. */
export function getCompleteSteps(missing: MissingItem[]): StepId[] {
  return STEP_IDS.filter((id) => id !== "review" && !missing.some(({ step }) => step === id));
}
