"use client";

import { Button, ButtonLink } from "@toraline.tech/ui";
import Link from "next/link";

import { STEP_ACTIONS } from "@/lib/onboarding/constants";
import { getPreviousStep } from "@/lib/onboarding/steps";

import { SavedTime } from "./saved-time";
import type { StepFormControl } from "./use-step-form";

/** The buttons under the form of a step. "Save and continue" is the submit button of the form. */
export function StepActions({ control }: { control: StepFormControl }) {
  const { stepId, state, isSaving, save } = control;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <BackButton control={control} />
      <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
        <SavedTime savedAt={state?.savedAt} />
        <Button variant="secondary" disabled={isSaving} onClick={() => save(stepId)}>
          {STEP_ACTIONS.save}
        </Button>
        <Button type="submit" loading={isSaving}>
          {STEP_ACTIONS.saveAndContinue}
        </Button>
      </div>
    </div>
  );
}

/** Saves and opens the step before. On the first step it opens the initial screen, until there is something saved. */
function BackButton({ control: { stepId, state, isSaving, save } }: { control: StepFormControl }) {
  const previousStep = getPreviousStep(stepId);

  if (previousStep) {
    return (
      <Button variant="secondary" disabled={isSaving} onClick={() => save(previousStep.id)}>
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
