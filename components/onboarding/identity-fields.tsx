"use client";

import { Field, TextInput } from "@toraline.tech/ui";

import type { FieldMessages } from "@/lib/api/responses";
import { IDENTITY_FORM } from "@/lib/onboarding/constants";

import type { FieldProps } from "./use-step-form";

type IdentityFieldName = "legalName" | "dateOfBirth" | "street" | "city" | "state" | "zipCode";

type IdentityFieldsProps = {
  errors: FieldMessages;
  getFieldProps: (name: IdentityFieldName) => FieldProps;
};

/** The legal name, the date of birth and the address. */
export function IdentityFields({ errors, getFieldProps }: IdentityFieldsProps) {
  return (
    <>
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
    </>
  );
}
