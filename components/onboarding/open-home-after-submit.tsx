"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { PAGES } from "@/lib/onboarding/constants";
import { getStep } from "@/lib/onboarding/steps";
import type { OnboardingState } from "@/lib/onboarding/types";

import { useOnboarding } from "./use-onboarding";

/** Opens Home when a step is shown after the submit: with the Back button of the browser, or in another tab. The server does the same for a new page. */
export function OpenHomeAfterSubmit({ initialState }: { initialState: OnboardingState | null }) {
  const { replace } = useRouter();
  const isSubmitted = Boolean(useOnboarding(initialState)?.submittedAt);
  // The Review step shows the success message first, and that message opens Home.
  const isReview = usePathname() === getStep("review").url;

  useEffect(() => {
    if (isSubmitted && !isReview) replace(PAGES.home);
  }, [isSubmitted, isReview, replace]);

  return null;
}
