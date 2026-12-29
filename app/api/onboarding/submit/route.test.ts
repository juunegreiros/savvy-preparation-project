import { after } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import type { DocumentType } from "@/lib/documents/constants";
import { MISSING_TEXTS } from "@/lib/onboarding/constants";
import { browser } from "@/testing/fake-cookies";
import { documentRepository, savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";
import { COMPLETE_IDENTITY } from "@/testing/onboarding";

import { POST } from "./route";

vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

let advisorId: string;

function addDocument(type: DocumentType, status: "uploaded" | "signed"): Promise<string> {
  const file = Buffer.from("%PDF");
  return documentRepository.add({ advisorId, type, status, file, fileName: `${type}.pdf` });
}

/** Two answers "No" need only the photo ID and Form U4. */
beforeEach(async () => {
  savedDocuments.length = 0;
  vi.mocked(after).mockClear();
  advisorId = addOnboarding({ ...COMPLETE_IDENTITY, hasOutsideActivities: false, isMoving: false });
  browser.advisorId = advisorId;
  await addDocument("photo_id", "uploaded");
});

it("answers 200 when everything is there, and checks the uploaded file", async () => {
  await addDocument("form_u4", "signed");
  const response = await POST();

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    submittedAt: expect.any(String),
    documents: [
      { type: "photo_id", status: "checking" },
      { type: "form_u4", status: "signed" },
    ],
  });
  expect(after).toHaveBeenCalledTimes(1);
});

it("answers 422 with what is missing, and submits nothing", async () => {
  const response = await POST();

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({
    error: { code: API_ERROR.incomplete, fields: { form_u4: MISSING_TEXTS.form_u4 } },
  });
  expect(savedOnboardings.get(advisorId)?.submittedAt).toBeNull();
  expect(savedDocuments[0].status).toBe("uploaded");
  expect(after).not.toHaveBeenCalled();
});

it("submits once when it is called twice", async () => {
  await addDocument("form_u4", "signed");
  const first = await (await POST()).json();
  const response = await POST();

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ submittedAt: first.submittedAt });
  expect(after).toHaveBeenCalledTimes(1);
});

it("answers 404 with no onboarding", async () => {
  browser.advisorId = null;
  expect((await POST()).status).toBe(404);
});
