"use client";

import type { OnboardingState } from "@/lib/onboarding/types";

import { MissingList, ReviewList } from "./review-list";
import { SaveFailedToast } from "./save-failed-toast";
import { useRegisterLeaveStep } from "./step-navigation";
import { SubmitPanel } from "./submit-panel";
import { useStepWithoutFields } from "./use-step-form";

/** The Review step: what is missing, the state of each step, and the submit. */
export function ReviewStep({ initialState }: { initialState: OnboardingState | null }) {
  const control = useStepWithoutFields("review", initialState);
  const { state, save, hasSaveFailed } = control;
  useRegisterLeaveStep(save);
  // Without an onboarding, the server opens another page.
  if (!state) return null;

  return (
    <>
      <MissingList missing={state.missing} onOpen={save} />
      <ReviewList state={state} onOpen={save} />
      <SubmitPanel control={control} />
      {hasSaveFailed && <SaveFailedToast control={control} />}
    </>
  );
}
