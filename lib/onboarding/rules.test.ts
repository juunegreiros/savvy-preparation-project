import { expect, it } from "vitest";

import type { OnboardingDetails } from "@/lib/onboarding/types";
import { COMPLETE_IDENTITY, createDraft, EMAIL_ONLY_DETAILS } from "@/testing/onboarding";

import { getMissing } from "./missing";
import { getCompleteSteps, replaceDocument } from "./rules";

const getComplete = (details: OnboardingDetails) => getCompleteSteps(getMissing(details, []));

const MOVE = {
  isMoving: true,
  previousFirm: "Old Firm",
  lastDay: "2026-12-18",
  custodian: "schwab",
} as const;

const COMPLETE_DETAILS = { ...EMAIL_ONLY_DETAILS, ...COMPLETE_IDENTITY };

it("has Identity complete with every detail", () => {
  expect(getComplete(COMPLETE_DETAILS)).toContain("identity");
});

it.each(["legalName", "dateOfBirth", "street", "city", "state", "zipCode"])(
  "does not have Identity complete with no %s",
  (field) => {
    expect(getComplete({ ...COMPLETE_DETAILS, [field]: null })).not.toContain("identity");
  },
);

it.each([
  ["No", { hasOutsideActivities: false }],
  ["Yes and a description", { hasOutsideActivities: true, outsideActivities: "Tax advice" }],
])("has Registration complete with %s, and no CRD number", (_case, answers) => {
  expect(getComplete({ ...EMAIL_ONLY_DETAILS, ...answers })).toContain("registration");
});

it.each([
  ["no answer", {}],
  ["Yes and no description", { hasOutsideActivities: true }],
])("does not have Registration complete with %s", (_case, answers) => {
  expect(getComplete({ ...EMAIL_ONLY_DETAILS, ...answers })).not.toContain("registration");
});

it.each([
  ["No", { isMoving: false }],
  ["Yes and the three details", MOVE],
])("has Transition complete with %s", (_case, answers) => {
  expect(getComplete({ ...EMAIL_ONLY_DETAILS, ...answers })).toContain("transition");
});

it.each([
  ["no answer", {}],
  ["Yes and no previous firm", { ...MOVE, previousFirm: null }],
  ["Yes and no last day", { ...MOVE, lastDay: null }],
  ["Yes and no custodian", { ...MOVE, custodian: null }],
])("does not have Transition complete with %s", (_case, answers) => {
  expect(getComplete({ ...EMAIL_ONLY_DETAILS, ...answers })).not.toContain("transition");
});

it("no longer has a document missing after its new version", () => {
  const draft = createDraft({ hasOutsideActivities: false, isMoving: false });
  const state = replaceDocument(draft, { ...draft.documents[0], status: "uploaded" });

  expect(draft.missing).toContainEqual({ step: "documents", name: "photo_id" });
  expect(state.missing).not.toContainEqual({ step: "documents", name: "photo_id" });
});
