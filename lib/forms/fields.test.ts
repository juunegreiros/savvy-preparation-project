import { expect, it } from "vitest";

import type { FormType } from "@/lib/documents/constants";
import type { StepId } from "@/lib/onboarding/steps";
import type { OnboardingDetails } from "@/lib/onboarding/types";
import { COMPLETE_DETAILS } from "@/testing/onboarding";

import { getFormsToSignAgain, getMissingStep } from "./fields";

it.each<[Partial<OnboardingDetails>, FormType[]]>([
  [{}, []],
  [{ email: "new@example.com" }, []],
  [{ lastDay: "2026-12-19" }, []],
  [{ legalName: "Ana Lima" }, ["form_u4", "custodian_package"]],
  [{ dateOfBirth: "1990-05-21" }, ["form_u4", "custodian_package"]],
  [{ zipCode: "10002" }, ["form_u4", "custodian_package"]],
  [{ crdNumber: "7654321" }, ["form_u4"]],
  [{ crdNumber: null }, ["form_u4"]],
  [{ outsideActivities: "Coaches a team" }, ["form_u4"]],
  [{ custodian: "fidelity" }, ["custodian_package"]],
  [{ previousFirm: "Sample Partners" }, ["custodian_package"]],
])("after a change of %j, the forms to sign again are %j", (change, forms) => {
  expect(getFormsToSignAgain(COMPLETE_DETAILS, { ...COMPLETE_DETAILS, ...change })).toEqual(forms);
});

it.each<[Partial<OnboardingDetails>, StepId | null]>([
  [{}, null],
  [{ crdNumber: null }, null],
  [{ hasOutsideActivities: false, outsideActivities: null }, null],
  [{ outsideActivities: null }, "registration"],
  [{ hasOutsideActivities: null, outsideActivities: null }, "registration"],
  [{ street: null, hasOutsideActivities: null }, "identity"],
])("with %j, the step to complete before Form U4 is %s", (change, step) => {
  expect(getMissingStep("form_u4", { ...COMPLETE_DETAILS, ...change })).toBe(step);
});

it("asks for the Transition step before the custodian package, only while its details are empty", () => {
  const withoutLastDay = { ...COMPLETE_DETAILS, lastDay: null };
  expect(getMissingStep("custodian_package", withoutLastDay)).toBeNull();
  expect(getMissingStep("custodian_package", { ...withoutLastDay, custodian: null })).toBe(
    "transition",
  );
});
