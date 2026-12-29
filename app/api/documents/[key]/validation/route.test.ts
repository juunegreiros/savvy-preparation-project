import { after } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import type { DocumentType, SavedDocumentStatus } from "@/lib/documents/constants";
import { mockProvider } from "@/lib/verification/mock";
import { browser } from "@/testing/fake-cookies";
import { documentRepository, savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";

import { POST } from "./route";

const afterTasks = vi.hoisted((): (() => Promise<void>)[] => []);

vi.mock("next/server", () => ({
  after: vi.fn((task: () => Promise<void>) => afterTasks.push(task)),
}));
vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

let advisorId: string;

beforeEach(() => {
  vi.mocked(after).mockClear();
  afterTasks.length = 0;
  savedDocuments.length = 0;
  advisorId = addOnboarding();
  savedOnboardings.get(advisorId)!.submittedAt = new Date();
  browser.advisorId = advisorId;
});

afterEach(() => {
  vi.restoreAllMocks();
});

function addFile(status: SavedDocumentStatus, type: DocumentType = "photo_id"): Promise<string> {
  const file = Buffer.from("%PDF");
  return documentRepository.add({ advisorId, type, status, file, fileName: `${status}.pdf` });
}

function send(key = "photo_id"): Promise<Response> {
  const request = new Request("http://localhost/api/documents", { method: "POST" });
  return POST(request, { params: Promise.resolve({ key }) });
}

it("answers 202 for an uploaded file, and only that file is validated", async () => {
  await addFile("needs_fix");
  await addFile("uploaded");
  const response = await send();

  expect(response.status).toBe(202);
  expect((await response.json()).documents[0]).toMatchObject({
    status: "checking",
    file: { fileName: "uploaded.pdf" },
  });
  expect(savedDocuments[0].status).toBe("needs_fix");
  expect(after).toHaveBeenCalledTimes(1);
});

it.each<[SavedDocumentStatus, DocumentType]>([
  ["checking", "photo_id"],
  ["needs_fix", "photo_id"],
  ["verified", "photo_id"],
  ["signed", "form_u4"],
])("answers 422 when the document is %s, and changes nothing", async (status, type) => {
  await addFile(status, type);
  const response = await send(type);

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.nothingToSend } });
  expect(savedDocuments[0].status).toBe(status);
  expect(after).not.toHaveBeenCalled();
});

it("answers 422 for a document with no file", async () => {
  expect((await send()).status).toBe(422);
});

it("answers 422 before the submit, and validates nothing", async () => {
  await addFile("uploaded");
  savedOnboardings.get(advisorId)!.submittedAt = null;
  const response = await send();

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.notSubmitted } });
  expect(after).not.toHaveBeenCalled();
});

it("answers 404 for a document that isn't there, and with no onboarding", async () => {
  await addFile("uploaded");
  expect((await send("outside_activities_form")).status).toBe(404);

  browser.advisorId = null;
  expect((await send()).status).toBe(404);
});

it("starts one validation with two calls at the same time", async () => {
  await addFile("uploaded");
  const responses = await Promise.all([send(), send()]);

  expect(responses.map(({ status }) => status).toSorted()).toEqual([202, 422]);
  expect(after).toHaveBeenCalledTimes(1);
});

it("ignores the late answer about a file when a newer one was sent", async () => {
  vi.spyOn(mockProvider, "check").mockResolvedValueOnce("expired").mockResolvedValueOnce(null);
  await addFile("uploaded");
  await send();
  await addFile("uploaded");
  await send();
  expect(savedDocuments.map(({ status }) => status)).toEqual(["uploaded", "checking"]);

  for (const finish of afterTasks) await finish();

  expect(savedDocuments.map(({ status }) => status)).toEqual(["uploaded", "verified"]);
  expect(savedDocuments[0].issueCode).toBeNull();
});
