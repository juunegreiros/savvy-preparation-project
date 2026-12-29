import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { getFieldMessages } from "@/lib/api/field-messages";
import { COMPLETE_IDENTITY } from "@/testing/onboarding";

import { FIELD_MESSAGES } from "./constants";
import { identitySchema, registrationSchema } from "./validation";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 28, 12) });
});

afterEach(() => {
  vi.useRealTimers();
});

function getMessages(details: Record<string, string>) {
  const { error } = identitySchema.safeParse({
    ...COMPLETE_IDENTITY,
    ...details,
  });
  return error ? getFieldMessages(error) : {};
}

it("accepts every detail filled in", () => {
  expect(getMessages({})).toEqual({});
});

it.each(["legalName", "dateOfBirth", "street", "city", "state", "zipCode"])(
  "accepts an empty %s in a draft, and saves it as null",
  (field) => {
    const details = identitySchema.parse({
      ...COMPLETE_IDENTITY,
      [field]: "  ",
    });
    expect(details).toMatchObject({ [field]: null });
  },
);

it.each([
  ["an empty email", "email", "", FIELD_MESSAGES.email],
  ["an email with no domain", "email", "ana@", FIELD_MESSAGES.email],
  ["a future date", "dateOfBirth", "2026-12-29", FIELD_MESSAGES.futureDate],
  ["a person who turns 18 tomorrow", "dateOfBirth", "2008-12-29", FIELD_MESSAGES.tooYoung],
  ["a day that does not exist", "dateOfBirth", "1990-02-30", FIELD_MESSAGES.date],
  ["a year before 1900", "dateOfBirth", "0199-05-20", FIELD_MESSAGES.date],
  ["a ZIP code with four digits", "zipCode", "1000", FIELD_MESSAGES.zipCode],
  ["a ZIP code with letters", "zipCode", "1000A", FIELD_MESSAGES.zipCode],
  ["a very long name", "legalName", "a".repeat(201), FIELD_MESSAGES.tooLong],
])("refuses %s", (_case, field, value, message) => {
  expect(getMessages({ [field]: value })).toEqual({ [field]: message });
});

it.each([
  ["a person who turns 18 today", "dateOfBirth", "2008-12-28"],
  ["a ZIP code with nine digits", "zipCode", "10001-1234"],
])("accepts %s", (_case, field, value) => {
  expect(getMessages({ [field]: value })).toEqual({});
});

it("refuses a CRD number with letters", () => {
  const { error } = registrationSchema.partial().safeParse({ crdNumber: "12A4" });
  expect(error && getFieldMessages(error)).toEqual({ crdNumber: FIELD_MESSAGES.crdNumber });
});
