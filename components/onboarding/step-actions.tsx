"use client";

import { Button, ButtonLink } from "@toraline.tech/ui";
import Link from "next/link";

import { STEP_ACTIONS } from "@/lib/onboarding/constants";
import { getContinueTarget, getPreviousStep } from "@/lib/onboarding/steps";

import { SavedTime } from "./saved-time";
import type { StepFormControl } from "./use-step-form";

/** The buttons under the form of a step. "Save and continue" is the submit button of the form. */
export function StepActions({ control }: { control: StepFormControl }) {
  const { stepId, state, savingTarget, save } = control;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <BackButton control={control} />
      <SavedTime savedAt={state?.savedAt} />
      <div className="flex gap-3 max-sm:ml-auto">
        <Button variant="secondary" loading={savingTarget === stepId} onClick={() => save(stepId)}>
          {STEP_ACTIONS.save}
        </Button>
        <Button type="submit" loading={savingTarget === getContinueTarget(stepId)}>
          {STEP_ACTIONS.saveAndContinue}
        </Button>
      </div>
    </div>
  );
}

/** Saves and opens the step before. On the first step it opens the initial screen, until there is something saved. */
export function BackButton({
  control: { stepId, state, savingTarget, save },
}: {
  control: StepFormControl;
}) {
  const previousStep = getPreviousStep(stepId);

  if (previousStep) {
    return (
      <Button
        variant="secondary"
        loading={savingTarget === previousStep.id}
        onClick={() => save(previousStep.id)}
      >
        {STEP_ACTIONS.back}
      </Button>
    );
  }
  // After the first save, the initial screen only opens the step where the advisor stopped.
  if (state) return null;
  return (
    <ButtonLink linkComponent={Link} href="/" variant="secondary">
      {STEP_ACTIONS.back}
    </ButtonLink>
  );
}
