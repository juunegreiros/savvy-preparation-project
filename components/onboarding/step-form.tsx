"use client";

import { Button, Card } from "@toraline.tech/ui";
import type { ReactNode } from "react";

import { Toast } from "@/components/toast";
import { SAVE_FAILED } from "@/lib/onboarding/constants";
import { getContinueTarget } from "@/lib/onboarding/steps";

import { StepActions } from "./step-actions";
import { useRegisterLeaveStep } from "./step-navigation";
import type { StepFormControl } from "./use-step-form";

type StepFormProps = {
  control: StepFormControl;
  /** The fields. */
  children: ReactNode;
};

/** The form of a step: its fields in a card, its buttons, and the message when saving fails. */
export function StepForm({ control, children }: StepFormProps) {
  const { stepId, formRef, savingTarget, hasSaveFailed, save, tryAgain, closeMessage } = control;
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
      <Card variant="strong" className="flex flex-col gap-5 p-6">
        {children}
      </Card>
      <StepActions control={control} />
      {hasSaveFailed && (
        <Toast
          title={SAVE_FAILED.title}
          description={SAVE_FAILED.description}
          onClose={closeMessage}
          action={
            <Button loading={savingTarget !== null} onClick={tryAgain}>
              {SAVE_FAILED.tryAgain}
            </Button>
          }
        />
      )}
    </form>
  );
}
