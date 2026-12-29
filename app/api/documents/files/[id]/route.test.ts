import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import type { SavedDocumentStatus } from "@/lib/documents/constants";
import { browser } from "@/testing/fake-cookies";
import { documentRepository, savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";

import { DELETE, GET } from "./route";

vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

const CONTENT = "%PDF-1.7 sample";

beforeEach(async () => {
  savedDocuments.length = 0;
  browser.advisorId = crypto.randomUUID();
  await documentRepository.add({
    advisorId: browser.advisorId,
    type: "photo_id",
    status: "uploaded",
    file: Buffer.from(CONTENT),
    fileName: "José’s ID (new).pdf",
  });
});

function read(id: string, query = ""): Promise<Response> {
  const request = new NextRequest(`http://localhost/api/documents/files/${id}${query}`);
  return GET(request, { params: Promise.resolve({ id }) });
}

it.each([
  ["shows the file", "", "inline"],
  ["downloads the file", "?download=1", "attachment"],
])("%s, with its name", async (_case, query, disposition) => {
  const response = await read(savedDocuments[0].id, query);

  expect(response.status).toBe(200);
  expect(await response.text()).toBe(CONTENT);
  expect(response.headers.get("Content-Type")).toBe("application/pdf");
  expect(response.headers.get("Content-Disposition")).toBe(
    `${disposition}; filename*=UTF-8''Jos%C3%A9%E2%80%99s%20ID%20%28new%29.pdf`,
  );
});

it("answers 404 for a file of another advisor", async () => {
  browser.advisorId = crypto.randomUUID();
  expect((await read(savedDocuments[0].id)).status).toBe(404);
});

it("answers 404 for an id that doesn't exist, and with no cookie", async () => {
  expect((await read("not-an-id")).status).toBe(404);

  browser.advisorId = null;
  expect((await read(savedDocuments[0].id)).status).toBe(404);
});

/** An onboarding that was submitted, with one photo ID for each status, oldest first. */
async function submitWithFiles(...statuses: SavedDocumentStatus[]): Promise<void> {
  savedDocuments.length = 0;
  browser.advisorId = addOnboarding();
  savedOnboardings.get(browser.advisorId)!.submittedAt = new Date();
  for (const status of statuses) {
    await documentRepository.add({
      advisorId: browser.advisorId,
      type: "photo_id",
      status,
      file: Buffer.from(CONTENT),
      fileName: `${status}.pdf`,
    });
  }
}

function remove(id: string): Promise<Response> {
  const request = new Request(`http://localhost/api/documents/files/${id}`, { method: "DELETE" });
  return DELETE(request, { params: Promise.resolve({ id }) });
}

it("removes a file that was not sent, and the file before it is the current one again", async () => {
  await submitWithFiles("verified", "uploaded");
  const response = await remove(savedDocuments[1].id);

  expect(response.status).toBe(200);
  const { documents } = await response.json();
  expect(documents[0]).toMatchObject({ status: "verified", file: { fileName: "verified.pdf" } });
  expect(documents[0].history).toHaveLength(1);
});

it("asks for the document again when its only file is removed", async () => {
  await submitWithFiles("uploaded");
  const response = await remove(savedDocuments[0].id);

  const { documents } = await response.json();
  expect(documents[0]).toMatchObject({ status: "needed", file: null, history: [] });
});

it.each<[string, SavedDocumentStatus[]]>([
  ["that is being validated", ["checking"]],
  ["that was rejected", ["needs_fix"]],
  ["that was verified", ["verified"]],
  ["with a newer one", ["uploaded", "uploaded"]],
])("answers 422 for a file %s, and keeps it", async (_case, statuses) => {
  await submitWithFiles(...statuses);
  const response = await remove(savedDocuments[0].id);

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.fileNotRemovable } });
  expect(savedDocuments).toHaveLength(statuses.length);
});

it("answers 422 before the submit, and keeps the file", async () => {
  await submitWithFiles("uploaded");
  savedOnboardings.get(browser.advisorId!)!.submittedAt = null;
  const response = await remove(savedDocuments[0].id);

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.notSubmitted } });
  expect(savedDocuments).toHaveLength(1);
});

it("answers 404 for a file of another advisor, and with no cookie, and keeps the file", async () => {
  await submitWithFiles("uploaded");
  browser.advisorId = addOnboarding();
  expect((await remove(savedDocuments[0].id)).status).toBe(404);

  browser.advisorId = null;
  expect((await remove(savedDocuments[0].id)).status).toBe(404);
  expect(savedDocuments).toHaveLength(1);
});
