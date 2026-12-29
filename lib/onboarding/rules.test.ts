import { expect, it } from "vitest";

import { COMPLETE_IDENTITY, EMAIL_ONLY_DETAILS } from "@/testing/onboarding";

import { getCompleteSteps } from "./rules";

const COMPLETE_DETAILS = { ...EMAIL_ONLY_DETAILS, ...COMPLETE_IDENTITY };

it("has Identity complete with every detail", () => {
  expect(getCompleteSteps(COMPLETE_DETAILS)).toContain("identity");
});

it.each(["legalName", "dateOfBirth", "street", "city", "state", "zipCode"])(
  "does not have Identity complete with no %s",
  (field) => {
    expect(getCompleteSteps({ ...COMPLETE_DETAILS, [field]: null })).not.toContain("identity");
  },
);
