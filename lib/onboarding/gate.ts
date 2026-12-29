import "server-only";

import { redirect } from "next/navigation";

import { getCurrentOnboarding } from "./session";
import { getStep, type StepId } from "./steps";
import type { OnboardingState } from "./types";

/** Returns the onboarding for a step. With no onboarding, every step except Identity opens Identity. */
export async function openStep(stepId: StepId): Promise<OnboardingState | null> {
  const state = await getCurrentOnboarding();
  if (!state && stepId !== "identity") redirect(getStep("identity").url);
  return state;
}

/** Opens the step where the advisor stopped. With no onboarding, it does nothing. */
export async function continueOnboarding(): Promise<void> {
  const state = await getCurrentOnboarding();
  if (state) redirect(getStep(state.currentStep).url);
}
