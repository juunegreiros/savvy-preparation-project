"use client";

import { Card } from "@toraline.tech/ui";
import type { ReactNode } from "react";

import { getContinueTarget } from "@/lib/onboarding/steps";

import { SaveFailedToast } from "./save-failed-toast";
import { StepActions } from "./step-actions";
import { useRegisterLeaveStep } from "./step-navigation";
import type { StepFormControl } from "./use-step-form";

type StepFormProps = {
  control: StepFormControl;
  /** The fields. The Documents step has none. */
  children?: ReactNode;
};

/** The form of a step: its fields in a card, its buttons, and the message when saving fails. */
export function StepForm({ control, children }: StepFormProps) {
  const { stepId, formRef, hasSaveFailed, save } = control;
  useRegisterLeaveStep(save);

  return (
    <form
      ref={formRef}
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        save(getContinueTarget(stepId));
      }}
    >
      {children && (
        <Card variant="strong" className="flex flex-col gap-5 p-6">
          {children}
        </Card>
      )}
      <StepActions control={control} />
      {hasSaveFailed && <SaveFailedToast control={control} />}
    </form>
  );
}
