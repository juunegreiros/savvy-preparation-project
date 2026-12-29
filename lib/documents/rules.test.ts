import { describe, expect, it } from "vitest";

import { EMAIL_ONLY_DETAILS } from "@/testing/onboarding";

import type { DocumentStatus } from "./constants";
import type { DocumentRecord } from "./repository";
import { areDocumentsComplete, getDocumentStates, getNeededDocuments } from "./rules";

const ALWAYS = ["photo_id", "form_u4"];
const WHEN_MOVING = ["previous_firm_agreement", "custodian_package"];

function createRecord(status: DocumentRecord["status"], day: number): DocumentRecord {
  return {
    id: crypto.randomUUID(),
    type: "photo_id",
    status,
    fileName: "id.pdf",
    issueCode: null,
    createdAt: new Date(2026, 11, day),
  };
}

it.each([
  { hasOutsideActivities: false, isMoving: false, needed: ALWAYS },
  { hasOutsideActivities: true, isMoving: false, needed: [...ALWAYS, "outside_activities_form"] },
  { hasOutsideActivities: false, isMoving: true, needed: [...ALWAYS, ...WHEN_MOVING] },
  {
    hasOutsideActivities: true,
    isMoving: true,
    needed: [...ALWAYS, "outside_activities_form", ...WHEN_MOVING],
  },
])(
  "needs the right documents with outside activities $hasOutsideActivities and moving $isMoving",
  ({ needed, ...answers }) => {
    expect(getNeededDocuments(answers).toSorted()).toEqual(needed.toSorted());
  },
);

describe("the status of a document", () => {
  const getPhotoIdStatus = (records: DocumentRecord[]) =>
    getDocumentStates(EMAIL_ONLY_DETAILS, records).find(({ type }) => type === "photo_id")?.status;

  it("is Needed when nothing is saved", () => {
    expect(getPhotoIdStatus([])).toBe("needed");
  });

  it("comes from the newest one, in any order", () => {
    const records = [createRecord("needs_fix", 1), createRecord("uploaded", 3)];
    expect(getPhotoIdStatus([...records, createRecord("verified", 2)])).toBe("uploaded");
    expect(getPhotoIdStatus(records.toReversed())).toBe("uploaded");
  });

  it("goes back to Needed when a detail changed after the signature, and says why", () => {
    const signed = { ...createRecord("signed", 1), type: "form_u4" } as const;
    const getForm = (record: DocumentRecord) =>
      getDocumentStates(EMAIL_ONLY_DETAILS, [record]).find(({ type }) => type === "form_u4");

    expect(getForm(signed)).toMatchObject({ status: "signed", file: { id: signed.id } });
    expect(getForm({ ...signed, issueCode: "details_changed" })).toMatchObject({
      status: "needed",
      file: null,
      issueCode: "details_changed",
    });
  });
});

it.each<[DocumentStatus, boolean]>([
  ["signed", true],
  ["needed", false],
])("with the last form %s, Documents is complete: %s", (status, isComplete) => {
  const documents = getDocumentStates(EMAIL_ONLY_DETAILS, [createRecord("uploaded", 1)]);
  expect(
    areDocumentsComplete(
      documents.map((document) =>
        document.type === "form_u4" ? { ...document, status } : document,
      ),
    ),
  ).toBe(isComplete);
});
