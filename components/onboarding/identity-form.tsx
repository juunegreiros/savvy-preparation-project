"use client";

import { Field, TextInput } from "@toraline.tech/ui";

import { IDENTITY_FORM } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { identitySchema } from "@/lib/onboarding/validation";

import { IdentityFields } from "./identity-fields";
import { StepForm } from "./step-form";
import { useStepForm } from "./use-step-form";

function toValues(state: OnboardingState | null) {
  const details = state?.details;
  return {
    email: details?.email ?? "",
    legalName: details?.legalName ?? "",
    dateOfBirth: details?.dateOfBirth ?? "",
    street: details?.street ?? "",
    city: details?.city ?? "",
    state: details?.state ?? "",
    zipCode: details?.zipCode ?? "",
  };
}

/** The form of the Identity step. */
export function IdentityForm({ initialState }: { initialState: OnboardingState | null }) {
  const { control, errors, getFieldProps } = useStepForm({
    stepId: "identity",
    initialState,
    schema: identitySchema,
    toValues,
    toDetails: (values) => values,
  });

  return (
    <StepForm control={control}>
      <Field label={IDENTITY_FORM.email} error={errors.email}>
        <TextInput type="email" autoComplete="email" {...getFieldProps("email")} />
      </Field>
      <IdentityFields errors={errors} getFieldProps={getFieldProps} />
    </StepForm>
  );
}
