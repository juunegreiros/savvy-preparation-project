"use client";

import { Card, Field, TextInput } from "@toraline.tech/ui";

import { IDENTITY_FORM } from "@/lib/onboarding/constants";
import { getStep } from "@/lib/onboarding/steps";

import { StepActions } from "./step-actions";

/** The form of the Identity step. */
export function IdentityForm() {
  return (
    <form className="flex flex-col gap-6" noValidate>
      <Card variant="strong" className="flex flex-col gap-5 p-6">
        <Field label={IDENTITY_FORM.email}>
          <TextInput name="email" type="email" autoComplete="email" />
        </Field>
        <Field label={IDENTITY_FORM.legalName}>
          <TextInput name="legalName" autoComplete="name" />
        </Field>
        <Field label={IDENTITY_FORM.dateOfBirth}>
          <TextInput name="dateOfBirth" type="date" autoComplete="bday" />
        </Field>
        <Field label={IDENTITY_FORM.street}>
          <TextInput name="street" autoComplete="street-address" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-3 sm:gap-4">
          <Field label={IDENTITY_FORM.city}>
            <TextInput name="city" autoComplete="address-level2" />
          </Field>
          <Field label={IDENTITY_FORM.state}>
            <TextInput name="state" autoComplete="address-level1" />
          </Field>
          <Field label={IDENTITY_FORM.zipCode}>
            <TextInput name="zipCode" inputMode="numeric" autoComplete="postal-code" />
          </Field>
        </div>
      </Card>
      <StepActions backUrl="/" nextUrl={getStep("registration").url} />
    </form>
  );
}
