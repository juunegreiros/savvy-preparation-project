import { expect, it } from "vitest";

import { getHistory } from "./history";
import type { DocumentRecord } from "./repository";

function createRecord(change: Partial<DocumentRecord>): DocumentRecord {
  return {
    id: crypto.randomUUID(),
    type: "photo_id",
    addedDocumentId: null,
    status: "verified",
    fileName: "id.pdf",
    issueCode: null,
    signedName: null,
    sizeInBytes: 1_200_000,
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
});
