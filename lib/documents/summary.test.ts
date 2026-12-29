import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ISSUES } from "@/lib/verification/issues";

import { NOTHING_SAVED } from "./constants";
import { getDocumentSummary } from "./summary";

// With no "Z", these are times in the time zone of the computer that runs the test.
const YESTERDAY = new Date("2026-12-27T21:10:00").toISOString();
const TODAY = new Date("2026-12-28T21:30:00").toISOString();
const FILE = { id: "file-1", fileName: "id.pdf", createdAt: YESTERDAY, signedName: null };
const DOCUMENT = { file: FILE, issueCode: null, statusChangedAt: TODAY };

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-28T22:00:00") });
});

afterEach(() => {
  vi.useRealTimers();
});

it.each([
  ["uploaded", {}, "Uploaded Dec 27 at 9:10 PM"],
  ["checking", {}, "Uploaded Dec 27 at 9:10 PM"],
  ["verified", {}, "Verified today at 9:30 PM"],
  ["signed", {}, "Signed Dec 27 at 9:10 PM"],
  ["needs_fix", { issueCode: "expired" }, ISSUES.expired.message],
  ["needed", { file: null, issueCode: "details_changed" }, ISSUES.details_changed.message],
  ["needed", { file: null, statusChangedAt: null }, NOTHING_SAVED],
] as const)("says where a document with the status %s is: %o", (status, change, text) => {
  expect(getDocumentSummary({ ...DOCUMENT, status, ...change })).toBe(text);
});
