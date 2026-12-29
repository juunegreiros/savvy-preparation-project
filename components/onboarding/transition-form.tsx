"use client";

import { Field, Select, TextInput } from "@toraline.tech/ui";

import { fromAnswer, toAnswer } from "@/lib/onboarding/answers";
import { ANSWER, CUSTODIANS, TRANSITION_FORM } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { transitionSchema } from "@/lib/onboarding/validation";

import { StepForm } from "./step-form";
import { useStepForm } from "./use-step-form";
import { YesNoQuestion } from "./yes-no-question";

const CUSTODIAN_OPTIONS = [{ value: "", label: TRANSITION_FORM.chooseCustodian }, ...CUSTODIANS];

/** What is saved when the advisor is not moving. */
const NO_MOVE = { previousFirm: null, lastDay: null, custodian: null };

function toValues(state: OnboardingState | null) {
  const details = state?.details;
  return {
    isMoving: toAnswer(details?.isMoving),
    previousFirm: details?.previousFirm ?? "",
    lastDay: details?.lastDay ?? "",
    custodian: details?.custodian ?? "",
  };
}

function toDetails({ isMoving: answer, ...move }: ReturnType<typeof toValues>) {
  const isMoving = fromAnswer(answer);
  return isMoving ? { isMoving, ...move } : { isMoving, ...NO_MOVE };
}

/** The form of the Transition step. */
export function TransitionForm({ initialState }: { initialState: OnboardingState | null }) {
  const { control, values, errors, setValue, getFieldProps } = useStepForm({
    stepId: "transition",
    initialState,
    schema: transitionSchema,
    toValues,
    toDetails,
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
