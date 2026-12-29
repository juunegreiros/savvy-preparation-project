"use client";

import { Field, TextInput } from "@toraline.tech/ui";

import { IDENTITY_FORM } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { identitySchema } from "@/lib/onboarding/validation";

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
      <Field label={IDENTITY_FORM.legalName} error={errors.legalName}>
        <TextInput autoComplete="name" {...getFieldProps("legalName")} />
      </Field>
      <Field label={IDENTITY_FORM.dateOfBirth} error={errors.dateOfBirth}>
        <TextInput type="date" autoComplete="bday" {...getFieldProps("dateOfBirth")} />
      </Field>
      <Field label={IDENTITY_FORM.street} error={errors.street}>
        <TextInput autoComplete="street-address" {...getFieldProps("street")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-3 sm:gap-4">
        <Field label={IDENTITY_FORM.city} error={errors.city}>
          <TextInput autoComplete="address-level2" {...getFieldProps("city")} />
        </Field>
        <Field label={IDENTITY_FORM.state} error={errors.state}>
          <TextInput autoComplete="address-level1" {...getFieldProps("state")} />
        </Field>
        <Field label={IDENTITY_FORM.zipCode} error={errors.zipCode}>
          <TextInput inputMode="numeric" autoComplete="postal-code" {...getFieldProps("zipCode")} />
        </Field>
      </div>
    </StepForm>
  );
}
