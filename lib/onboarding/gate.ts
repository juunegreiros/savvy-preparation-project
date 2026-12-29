import "server-only";

import { redirect } from "next/navigation";

import { PAGES } from "./constants";
import { getCurrentOnboarding } from "./session";
import { getStep, STEPS, type StepId } from "./steps";
import type { OnboardingState } from "./types";

const STEP_URLS = STEPS.map(({ url }) => url);

/** The addresses that can open, and the one that opens instead of any other. */
function getOpenPages(state: OnboardingState | null): { open: string[]; otherwise: string } {
  if (!state) return { open: [PAGES.start, getStep("identity").url], otherwise: PAGES.start };
  if (state.submittedAt) return { open: [PAGES.home, PAGES.documents], otherwise: PAGES.home };
  return { open: STEP_URLS, otherwise: getStep(state.currentStep).url };
}

/** Returns the address to open instead of this one, or null when this one can open. */
export function findRedirect(url: string, state: OnboardingState | null): string | null {
  const { open, otherwise } = getOpenPages(state);
  return open.includes(url) ? null : otherwise;
}

/** Returns the onboarding for a page, or opens another page when this one can't open now. */
export async function openPage(url: string): Promise<OnboardingState | null> {
  const state = await getCurrentOnboarding();
  const target = findRedirect(url, state);
  if (target) redirect(target);
  return state;
}

/** The same, for a step. */
export function openStep(stepId: StepId): Promise<OnboardingState | null> {
  return openPage(getStep(stepId).url);
}
