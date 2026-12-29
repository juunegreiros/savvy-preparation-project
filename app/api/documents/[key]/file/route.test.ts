import { after } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { browser } from "@/testing/fake-cookies";
import { addDocumentOfAdvisor, savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";

import { POST } from "./route";

vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

const PDF_CONTENT = "%PDF-1.7 sample";
const PNG_CONTENT = "\u0089PNG sample";
const FIVE_MEGABYTES = 5 * 1024 * 1024;

beforeEach(() => {
  vi.mocked(after).mockClear();
  savedDocuments.length = 0;
  browser.advisorId = addOnboarding();
});

function upload(file: File | string, key = "photo_id"): Promise<Response> {
  const body = new FormData();
  body.set("file", file);
  const request = new Request("http://localhost/api/documents", { method: "POST", body });
  return POST(request, { params: Promise.resolve({ key }) });
}

it("answers 201 for a PDF, and the document is Uploaded", async () => {
  const response = await upload(new File([PDF_CONTENT], "id.pdf"));

  expect(response.status).toBe(201);
  const { documents } = await response.json();
  expect(documents).toContainEqual({
    key: "photo_id",
    name: "Photo ID",
    type: "photo_id",
    isRequired: true,
    status: "uploaded",
    file: {
      id: savedDocuments[0].id,
      fileName: "id.pdf",
      createdAt: savedDocuments[0].createdAt.toISOString(),
      signedName: null,
      sizeInBytes: PDF_CONTENT.length,
    },
    issueCode: null,
    missingStep: null,
    statusChangedAt: savedDocuments[0].statusChangedAt.toISOString(),
    canCheckAgain: false,
    history: [
      {
        id: savedDocuments[0].id,
        fileName: "id.pdf",
        createdAt: savedDocuments[0].createdAt.toISOString(),
        signedName: null,
        sizeInBytes: PDF_CONTENT.length,
        status: "uploaded",
        issueCode: null,
      },
    ],
  });
});

it("shows the new file after a second upload, and keeps the first one", async () => {
  await upload(new File([PDF_CONTENT], "first.pdf"));
  const response = await upload(new File([PDF_CONTENT], "second.pdf"));

  const { documents } = await response.json();
  expect(documents[0].file.fileName).toBe("second.pdf");
  expect(savedDocuments.map(({ fileName }) => fileName)).toEqual(["first.pdf", "second.pdf"]);
});

it.each([
  [
    "a PNG renamed to .pdf",
    new File([PNG_CONTENT], "id.pdf"),
    "This file is not a PDF. Choose a PDF.",
  ],
  ["a JPG", new File([PNG_CONTENT], "id.jpg"), "This file is a JPG. Choose a PDF."],
  [
    "a file over 4 MB",
    new File([PDF_CONTENT, new Uint8Array(FIVE_MEGABYTES)], "id.pdf"),
    "This file has 5.1 MB. The limit is 4 MB.",
  ],
])("answers 400 for %s, and saves nothing", async (_case, file, message) => {
  const response = await upload(file);

  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    error: { code: API_ERROR.invalidBody, fields: { file: message } },
  });
  expect(savedDocuments).toEqual([]);
});

it("answers 400 for a body with no file", async () => {
  expect((await upload("not a file")).status).toBe(400);
});

it("answers 422 for a document that is not needed", async () => {
  const response = await upload(new File([PDF_CONTENT], "a.pdf"), "outside_activities_form");

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.documentNotNeeded } });
});

it("answers 404 for a form that the app makes, and with no onboarding", async () => {
  const file = new File([PDF_CONTENT], "id.pdf");
  expect((await upload(file, "form_u4")).status).toBe(404);

  browser.advisorId = null;
  expect((await upload(file)).status).toBe(404);
});

it("answers 500 for a file name with “fail”, and keeps the old file", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  await upload(new File([PDF_CONTENT], "id.pdf"));
  const response = await upload(new File([PDF_CONTENT], "id-FAIL.pdf"));

  expect(response.status).toBe(500);
  expect(savedDocuments).toHaveLength(1);
  log.mockRestore();
});

/** Submits the onboarding of the browser, with a photo ID that has this status. */
async function submitWithPhotoId(status: "checking" | "needs_fix" | "verified"): Promise<void> {
  await upload(new File([PDF_CONTENT], "first.pdf"));
  savedDocuments[0].status = status;
  savedOnboardings.get(browser.advisorId!)!.submittedAt = new Date();
}

it.each(["checking", "needs_fix", "verified"] as const)(
  "saves a new file as Uploaded after the submit when the document is %s, and validates nothing",
  async (status) => {
    await submitWithPhotoId(status);
    const response = await upload(new File([PDF_CONTENT], "second.pdf"));

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      status: "action_needed",
      documents: [{ status: "uploaded", file: { fileName: "second.pdf" } }, { type: "form_u4" }],
    });
    expect(after).not.toHaveBeenCalled();
    expect(savedDocuments[0]).toMatchObject({ fileName: "first.pdf", status });
  },
);

it("saves a file in the document that the advisor added", async () => {
  savedOnboardings.get(browser.advisorId!)!.submittedAt = new Date();
  const key = addDocumentOfAdvisor(browser.advisorId!, "Proof of address");
  const response = await upload(new File([PDF_CONTENT], "bill.pdf"), key);

  expect(response.status).toBe(201);
  expect((await response.json()).documents).toMatchObject([
    { key: "photo_id", status: "needed" },
    { key: "form_u4" },
    { key, name: "Proof of address", status: "uploaded", file: { fileName: "bill.pdf" } },
  ]);
});
