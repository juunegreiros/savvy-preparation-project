import { expect, it } from "vitest";

import type { DocumentStatus } from "@/lib/documents/constants";
import { createDocument } from "@/testing/documents";
import { COMPLETE_DETAILS, createDraft } from "@/testing/onboarding";

import { getMissing } from "./missing";
import { getLastUpdate, getOnboardingStatus } from "./status";

const SUBMITTED_AT = new Date("2026-12-28T21:32:00.000Z");
const CHECKED_AT = "2026-12-28T21:32:02.000Z";

it.each<[string, Date | null, DocumentStatus[]]>([
  ["draft", null, ["uploaded", "signed"]],
  ["in_review", SUBMITTED_AT, ["checking", "signed"]],
  ["in_review", SUBMITTED_AT, ["verified", "checking"]],
  ["action_needed", SUBMITTED_AT, ["needs_fix", "signed"]],
  ["action_needed", SUBMITTED_AT, ["checking", "needs_fix"]],
  ["action_needed", SUBMITTED_AT, ["verified", "needed"]],
  ["action_needed", SUBMITTED_AT, ["uploaded", "signed"]],
  ["complete", SUBMITTED_AT, ["verified", "signed"]],
])("is %s, submitted at %s, with the documents %j", (status, submittedAt, statuses) => {
  const documents = statuses.map((documentStatus) => ({
    status: documentStatus,
    isRequired: true,
  }));
  expect(getOnboardingStatus(submittedAt, documents)).toBe(status);
});

it("has the submit as the last update, until a document changes after it", () => {
  const [photoId, formU4] = createDraft({}).documents;
  const signedBefore = { ...formU4, statusChangedAt: "2026-12-28T20:00:00.000Z" };
  const checking = { ...photoId, statusChangedAt: SUBMITTED_AT.toISOString() };
  const verified = { ...photoId, status: "verified" as const, statusChangedAt: CHECKED_AT };

  expect(getLastUpdate(SUBMITTED_AT, [checking, signedBefore])).toEqual({
    at: SUBMITTED_AT.toISOString(),
    document: null,
  });
  expect(getLastUpdate(SUBMITTED_AT, [verified, signedBefore])).toEqual({
    at: CHECKED_AT,
    document: { type: "photo_id", status: "verified" },
  });
});

it("ignores the documents that the advisor added", () => {
  const [photoId, formU4] = createDraft({}).documents;
  const required = [
    { ...photoId, status: "verified" as const, statusChangedAt: CHECKED_AT },
    { ...formU4, status: "signed" as const },
  ];
  const added = createDocument({
    key: "added",
    type: "other",
    isRequired: false,
    status: "needs_fix",
    issueCode: "expired",
    statusChangedAt: "2026-12-29T09:00:00.000Z",
  });

  expect(getOnboardingStatus(SUBMITTED_AT, [...required, added])).toBe("complete");
  expect(getLastUpdate(SUBMITTED_AT, [...required, added])?.at).toBe(CHECKED_AT);
  const withoutFile = { ...added, status: "needed" as const };
  expect(getMissing(COMPLETE_DETAILS, [...required, withoutFile])).toEqual([]);
});
