import { beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import type { SavedDocumentStatus } from "@/lib/documents/constants";
import { browser } from "@/testing/fake-cookies";
import {
  addDocumentOfAdvisor,
  documentRepository,
  savedAddedDocuments,
  savedDocuments,
} from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";

import { DELETE } from "./route";

vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

let advisorId: string;

beforeEach(() => {
  savedDocuments.length = 0;
  savedAddedDocuments.length = 0;
  advisorId = addOnboarding();
  savedOnboardings.get(advisorId)!.submittedAt = new Date();
  browser.advisorId = advisorId;
});

/** Adds a document with a file for each status, oldest first. */
async function addDocument(...statuses: SavedDocumentStatus[]): Promise<string> {
  const addedDocumentId = addDocumentOfAdvisor(advisorId, "Proof of address");
  for (const status of statuses) {
    const file = Buffer.from("%PDF");
    const fileName = `${status}.pdf`;
    await documentRepository.add({
      advisorId,
      type: "other",
      addedDocumentId,
      status,
      file,
      fileName,
    });
  }
  return addedDocumentId;
}

function deleteDocument(key: string): Promise<Response> {
  const request = new Request("http://localhost/api/documents", { method: "DELETE" });
  return DELETE(request, { params: Promise.resolve({ key }) });
}

it.each<SavedDocumentStatus[][]>([[["needs_fix", "needs_fix"]], [["uploaded"]], [[]]])(
  "deletes an added document with the files %j, and nothing else",
  async (statuses) => {
    const file = Buffer.from("%PDF");
    const photoId = { advisorId, type: "photo_id", file, fileName: "id.pdf" } as const;
    await documentRepository.add({ ...photoId, status: "verified" });
    const response = await deleteDocument(await addDocument(...statuses));

    expect(response.status).toBe(200);
    const { documents } = await response.json();
    expect(documents).toMatchObject([{ key: "photo_id" }, { key: "form_u4" }]);
    expect(savedAddedDocuments).toEqual([]);
    expect(savedDocuments).toMatchObject([{ fileName: "id.pdf" }]);
  },
);

it.each<[string, SavedDocumentStatus[]]>([
  ["is being validated", ["checking"]],
  ["is validated", ["verified"]],
  ["has a validated file before the current one", ["verified", "uploaded"]],
])("answers 422 for an added document that %s, and deletes nothing", async (_case, statuses) => {
  const response = await deleteDocument(await addDocument(...statuses));

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.documentNotDeletable } });
  expect(savedAddedDocuments).toHaveLength(1);
  expect(savedDocuments).toHaveLength(statuses.length);
});

it("answers 422 for a required document, also with no file", async () => {
  const response = await deleteDocument("photo_id");

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.documentNotDeletable } });
});

it("answers 422 before the submit", async () => {
  const key = await addDocument("uploaded");
  savedOnboardings.get(advisorId)!.submittedAt = null;
  const response = await deleteDocument(key);

  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.notSubmitted } });
  expect(savedAddedDocuments).toHaveLength(1);
});

it("answers 404 for a document of another advisor, and with no onboarding", async () => {
  const key = await addDocument("uploaded");
  const other = addOnboarding();
  savedOnboardings.get(other)!.submittedAt = new Date();
  browser.advisorId = other;
  expect((await deleteDocument(key)).status).toBe(404);

  browser.advisorId = null;
  expect((await deleteDocument(key)).status).toBe(404);
  expect(savedAddedDocuments).toHaveLength(1);
});
