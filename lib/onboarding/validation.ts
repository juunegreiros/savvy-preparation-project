import { z } from "zod";

import { CUSTODIAN_IDS, FIELD_MESSAGES, LIMITS, MISSING_TEXTS } from "./constants";
import { STEP_IDS } from "./steps";

/** Writes a day as the browser's date field does: 2026-12-28. */
function toDateText(year: number, month: number, day: number): string {
  const pad = (value: number, length: number) => String(value).padStart(length, "0");
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** Returns the day it is now, this number of years ago. Texts of days compare in the order of time. */
function getTodayYearsAgo(years: number): string {
  const today = new Date();
  return toDateText(today.getFullYear() - years, today.getMonth() + 1, today.getDate());
}

/** A detail that can be empty in a draft. An empty text is saved as null. */
function optionalDetail<Schema extends z.ZodType>(schema: Schema) {
  const emptyToNull = (value: unknown) =>
    typeof value === "string" && value.trim() === "" ? null : value;
  return z.preprocess(emptyToNull, schema.nullable());
}

const shortText = z.string().trim().max(LIMITS.textLength, FIELD_MESSAGES.tooLong);

const day = z.iso
  .date(FIELD_MESSAGES.date)
  .refine((value) => value >= toDateText(LIMITS.firstYear, 1, 1), FIELD_MESSAGES.date);

const dateOfBirth = day
  .refine((value) => value <= getTodayYearsAgo(0), FIELD_MESSAGES.futureDate)
  .refine((value) => value <= getTodayYearsAgo(LIMITS.minimumAge), FIELD_MESSAGES.tooYoung);

/** The rules of the Identity step. The form and the server use the same ones. */
export const identitySchema = z.object({
  email: z
    .string(FIELD_MESSAGES.email)
    .trim()
    .toLowerCase()
    .max(LIMITS.emailLength, FIELD_MESSAGES.tooLong)
    .pipe(z.email(FIELD_MESSAGES.email)),
  legalName: optionalDetail(shortText),
  dateOfBirth: optionalDetail(dateOfBirth),
  street: optionalDetail(shortText),
  city: optionalDetail(shortText),
  state: optionalDetail(shortText),
  zipCode: optionalDetail(
    z
      .string()
      .trim()
      .regex(/^\d{5}(-\d{4})?$/, FIELD_MESSAGES.zipCode),
  ),
});

const crdNumber = optionalDetail(
  z
    .string()
    .trim()
    .regex(/^\d+$/, FIELD_MESSAGES.crdNumber)
    .max(LIMITS.crdNumberLength, FIELD_MESSAGES.tooLong),
);

/** The rules of the Registration and compliance step. */
export const registrationSchema = z.object({
  crdNumber,
  hasOutsideActivities: z.boolean().nullable(),
  outsideActivities: optionalDetail(shortText),
});

/** The rules of the Transition step. */
export const transitionSchema = z.object({
  isMoving: z.boolean().nullable(),
  previousFirm: optionalDetail(shortText),
  lastDay: optionalDetail(day),
  custodian: optionalDetail(z.enum(CUSTODIAN_IDS)),
});

/** After the submit, a required detail can't be empty any more. */
function requiredDetail<Schema extends z.ZodType>(schema: Schema, message: string) {
  return schema.refine((value) => value !== null, message);
}

/** The rules of a correction after the submit. */
export const correctionSchema = z.object({
  legalName: requiredDetail(identitySchema.shape.legalName, MISSING_TEXTS.legalName),
  dateOfBirth: requiredDetail(identitySchema.shape.dateOfBirth, MISSING_TEXTS.dateOfBirth),
  street: requiredDetail(identitySchema.shape.street, MISSING_TEXTS.street),
  city: requiredDetail(identitySchema.shape.city, MISSING_TEXTS.city),
  state: requiredDetail(identitySchema.shape.state, MISSING_TEXTS.state),
  zipCode: requiredDetail(identitySchema.shape.zipCode, MISSING_TEXTS.zipCode),
  crdNumber,
});

/** The body of the first save. It needs an email. */
export const createOnboardingSchema = z.object({
  step: z.enum(STEP_IDS),
  details: identitySchema.partial().required({ email: true }),
});

/** The body of every later save: the details that changed, of any step. */
export const updateOnboardingSchema = z.object({
  step: z.enum(STEP_IDS),
  details: z
    .object({
      ...identitySchema.shape,
      ...registrationSchema.shape,
      ...transitionSchema.shape,
    })
    .partial(),
});

export type CreateOnboardingInput = z.output<typeof createOnboardingSchema>;
export type UpdateOnboardingInput = z.output<typeof updateOnboardingSchema>;
