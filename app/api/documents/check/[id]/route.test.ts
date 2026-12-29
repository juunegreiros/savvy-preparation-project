import { after } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import type { SavedDocumentStatus } from "@/lib/documents/constants";
import { browser } from "@/testing/fake-cookies";
import { documentRepository, savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding } from "@/testing/fake-onboarding-repository";

import { POST } from "./route";

vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

const JUST_BEFORE = 29_999;
const THIRTY_SECONDS = 30_000;

let advisorId: string;

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(after).mockClear();
  savedDocuments.length = 0;
  advisorId = addOnboarding();
  browser.advisorId = advisorId;
});

afterEach(() => {
  vi.useRealTimers();
});

function addPhotoId(status: SavedDocumentStatus): Promise<string> {
  const file = Buffer.from("%PDF");
  return documentRepository.add({ advisorId, type: "photo_id", status, file, fileName: "id.pdf" });
}

function checkAgain(id: string): Promise<Response> {
  const request = new Request("http://localhost/api/documents/check", { method: "POST" });
  return POST(request, { params: Promise.resolve({ id }) });
}

it("answers 422 before 30 seconds, and starts no check", async () => {
  const id = await addPhotoId("checking");
  vi.advanceTimersByTime(JUST_BEFORE);
  const response = await checkAgain(id);

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.checkRunning } });
  expect(after).not.toHaveBeenCalled();
});

it("answers 202 after 30 seconds, and starts one check also with two calls", async () => {
  const id = await addPhotoId("checking");
  vi.advanceTimersByTime(THIRTY_SECONDS);
  const responses = await Promise.all([checkAgain(id), checkAgain(id)]);

  expect(responses.map(({ status }) => status).toSorted()).toEqual([202, 422]);
  expect(after).toHaveBeenCalledTimes(1);
});

it("answers 422 for a document that is not being checked", async () => {
  const id = await addPhotoId("verified");
  vi.advanceTimersByTime(THIRTY_SECONDS);

  expect((await checkAgain(id)).status).toBe(422);
});

it("answers 404 for a document of another advisor, and with no onboarding", async () => {
  const id = await addPhotoId("checking");
  vi.advanceTimersByTime(THIRTY_SECONDS);

  browser.advisorId = addOnboarding();
  expect((await checkAgain(id)).status).toBe(404);
  browser.advisorId = null;
  expect((await checkAgain(id)).status).toBe(404);
  expect(after).not.toHaveBeenCalled();
});
