import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { getHistory, getHistoryText } from "./history";
import type { DocumentRecord } from "./repository";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 28, 22, 0) });
});

afterEach(() => {
  vi.useRealTimers();
});

function createRecord(change: Partial<DocumentRecord>): DocumentRecord {
  return {
    id: crypto.randomUUID(),
    type: "photo_id",
    status: "verified",
    fileName: "id.pdf",
    issueCode: null,
    signedName: null,
    createdAt: new Date(2026, 11, 28, 21, 30),
    statusChangedAt: new Date(2026, 11, 28, 21, 31),
    ...change,
  };
}

it("shows a rejected file and the new one, newest first, and the first one keeps its reason", () => {
  const rejected = createRecord({
    fileName: "id-expired.pdf",
    status: "needs_fix",
    issueCode: "expired",
    createdAt: new Date(2026, 11, 27, 21, 10),
  });
  const current = createRecord({ fileName: "id-current.pdf" });
  const other = createRecord({ type: "outside_activities_form" });
  const history = getHistory([rejected, other, current], "photo_id");

  expect(history).toMatchObject([
    { id: current.id, fileName: "id-current.pdf", status: "verified", issueCode: null },
    { id: rejected.id, fileName: "id-expired.pdf", status: "needs_fix", issueCode: "expired" },
  ]);
  expect(history.map(getHistoryText)).toEqual([
    "Uploaded today at 9:30 PM.",
    "Uploaded Dec 27 at 9:10 PM. Rejected: Your document has expired.",
  ]);
});

it("says that the details changed after a signature, and does not call it rejected", () => {
  const signed = createRecord({ type: "form_u4", status: "signed", issueCode: "details_changed" });

  expect(getHistory([signed], "form_u4").map(getHistoryText)).toEqual([
    "Signed today at 9:30 PM. Your details changed.",
  ]);
});
