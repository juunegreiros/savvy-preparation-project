import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { VERSION_HEADER } from "@/lib/forms/constants";
import { browser } from "@/testing/fake-cookies";
import { savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";
import { COMPLETE_DETAILS } from "@/testing/onboarding";
import { readPdfText } from "@/testing/read-pdf-text";

import { GET } from "../route";
import { POST } from "./route";

vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

const createContext = (type: string) => ({ params: Promise.resolve({ type }) });

beforeEach(() => {
  savedDocuments.length = 0;
  browser.advisorId = addOnboarding(COMPLETE_DETAILS);
});

function openForm(type = "form_u4"): Promise<Response> {
  return GET(new NextRequest("http://localhost/api/forms"), createContext(type));
}

async function readVersion(): Promise<string> {
  return (await openForm()).headers.get(VERSION_HEADER) ?? "";
}

async function sign(change: object = {}): Promise<Response> {
  const body = { name: "Ana Souza", agreed: true, version: await readVersion(), ...change };
  const request = new Request("http://localhost/api/forms", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return POST(request, createContext("form_u4"));
}

function changeDetails(change: Partial<typeof COMPLETE_DETAILS>): void {
  const onboarding = [...savedOnboardings.values()].at(-1)!;
  onboarding.details = { ...onboarding.details, ...change };
}

it("answers 201 when the name matches, and saves the signed PDF", async () => {
  const response = await sign({ name: "  Ana Souza " });

  expect(response.status).toBe(201);
  const { documents } = await response.json();
  expect(documents).toContainEqual(
    expect.objectContaining({
      type: "form_u4",
      status: "signed",
      file: expect.objectContaining({
        id: savedDocuments[0].id,
        fileName: "form-u4-signed.pdf",
      }),
    }),
  );
  expect(savedDocuments[0].signedName).toBe("Ana Souza");
  expect((await readPdfText(savedDocuments[0].file))[2]).toContain("Signed by Ana Souza");
});

it.each([
  { saved: "Ana  Souza", typed: "Ana Souza" },
  { saved: "Ana O'Brien", typed: "Ana O’Brien" },
  { saved: "Ana O’Brien", typed: "Ana  O'Brien" },
])("accepts “$typed” for the saved name “$saved”", async ({ saved, typed }) => {
  changeDetails({ legalName: saved });

  expect((await sign({ name: typed })).status).toBe(201);
});

it.each(["Ana", "ana souza", ""])(
  "answers 422 for the name “%s”, and saves nothing",
  async (name) => {
    const response = await sign({ name });

    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({
      error: {
        code: API_ERROR.wrongName,
        fields: { name: "Type your legal name exactly: Ana Souza" },
      },
    });
    expect(savedDocuments).toEqual([]);
  },
);

it("answers 400 without the agreement", async () => {
  expect((await sign({ agreed: false })).status).toBe(400);
  expect(savedDocuments).toEqual([]);
});

it("answers 422 when a detail is missing, to read the form and to sign it", async () => {
  changeDetails({ outsideActivities: null });

  for (const response of [await openForm(), await sign()]) {
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: { code: API_ERROR.detailMissing } });
  }
});

it("answers 422 for a form that is already signed", async () => {
  await sign();
  const response = await sign();

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.alreadySigned } });
  expect(savedDocuments).toHaveLength(1);
});

it("answers 409 when a detail changed after the advisor opened the form", async () => {
  const version = await readVersion();
  changeDetails({ crdNumber: "7654321" });
  const response = await sign({ version });

  expect(response.status).toBe(409);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.formChanged } });
  expect(savedDocuments).toEqual([]);
});

it("answers 404 for a document that is not a form, and with no onboarding", async () => {
  expect((await openForm("photo_id")).status).toBe(404);

  browser.advisorId = null;
  expect((await openForm()).status).toBe(404);
  expect((await sign()).status).toBe(404);
});
