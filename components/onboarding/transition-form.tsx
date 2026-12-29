"use client";

import { Field, Select, TextInput } from "@toraline.tech/ui";

import { ANSWER, CUSTODIANS, TRANSITION_FORM } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { transitionSchema } from "@/lib/onboarding/validation";

import { StepForm } from "./step-form";
import { useStepForm } from "./use-step-form";
import { YesNoQuestion } from "./yes-no-question";

const CUSTODIAN_OPTIONS = [{ value: "", label: TRANSITION_FORM.chooseCustodian }, ...CUSTODIANS];

const toValues = () => ({
  isMoving: "",
  previousFirm: "",
  lastDay: "",
  custodian: "",
});

/** The form of the Transition step. */
export function TransitionForm({ initialState }: { initialState: OnboardingState | null }) {
  const { control, values, errors, setValue, getFieldProps } = useStepForm({
    stepId: "transition",
    initialState,
    schema: transitionSchema,
    toValues,
    toDetails: (values) => values,
  });

  return (
    <StepForm control={control}>
      <YesNoQuestion
        name="isMoving"
        question={TRANSITION_FORM.isMoving}
        yes={TRANSITION_FORM.yes}
        no={TRANSITION_FORM.no}
        value={values.isMoving}
        onChange={(answer) => setValue("isMoving", answer)}
      />
      {values.isMoving === ANSWER.yes && (
        <>
          <Field label={TRANSITION_FORM.previousFirm} error={errors.previousFirm}>
            <TextInput autoComplete="organization" {...getFieldProps("previousFirm")} />
          </Field>
          <Field label={TRANSITION_FORM.lastDay} error={errors.lastDay}>
            <TextInput type="date" {...getFieldProps("lastDay")} />
          </Field>
          <Field
            label={TRANSITION_FORM.custodian}
            hint={TRANSITION_FORM.custodianHint}
            error={errors.custodian}
          >
            <Select options={CUSTODIAN_OPTIONS} {...getFieldProps("custodian")} />
          </Field>
        </>
      )}
    </StepForm>
  );
}
