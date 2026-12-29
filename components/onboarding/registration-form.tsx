"use client";

import { Field, TextInput } from "@toraline.tech/ui";

import { fromAnswer, toAnswer } from "@/lib/onboarding/answers";
import { ANSWER, REGISTRATION_FORM } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { registrationSchema } from "@/lib/onboarding/validation";

import { StepForm } from "./step-form";
import { useStepForm } from "./use-step-form";
import { YesNoQuestion } from "./yes-no-question";

function toValues(state: OnboardingState | null) {
  const details = state?.details;
  return {
    crdNumber: details?.crdNumber ?? "",
    hasOutsideActivities: toAnswer(details?.hasOutsideActivities),
    outsideActivities: details?.outsideActivities ?? "",
  };
}

function toDetails(values: ReturnType<typeof toValues>) {
  const hasOutsideActivities = fromAnswer(values.hasOutsideActivities);
  return {
    crdNumber: values.crdNumber,
    hasOutsideActivities,
    outsideActivities: hasOutsideActivities ? values.outsideActivities : null,
  };
}

/** The form of the Registration and compliance step. */
export function RegistrationForm({ initialState }: { initialState: OnboardingState | null }) {
  const { control, values, errors, setValue, getFieldProps } = useStepForm({
    stepId: "registration",
    initialState,
    schema: registrationSchema,
    toValues,
    toDetails,
  });

  return (
    <>
      <p className="text-body text-sm">{REGISTRATION_FORM.intro}</p>
      <StepForm control={control}>
        <Field
          label={REGISTRATION_FORM.crdNumber}
          hint={REGISTRATION_FORM.crdNumberHint}
          error={errors.crdNumber}
          optional
        >
          <TextInput inputMode="numeric" {...getFieldProps("crdNumber")} />
        </Field>
        <YesNoQuestion
          name="hasOutsideActivities"
          question={REGISTRATION_FORM.hasOutsideActivities}
          yes={REGISTRATION_FORM.yes}
          no={REGISTRATION_FORM.no}
          value={values.hasOutsideActivities}
          onChange={(answer) => setValue("hasOutsideActivities", answer)}
        />
        {values.hasOutsideActivities === ANSWER.yes && (
          <Field label={REGISTRATION_FORM.outsideActivities} error={errors.outsideActivities}>
            <TextInput {...getFieldProps("outsideActivities")} />
          </Field>
        )}
      </StepForm>
    </>
  );
}
