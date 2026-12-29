import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { VERSION_HEADER } from "@/lib/forms/constants";
import { MISSING_TEXTS } from "@/lib/onboarding/constants";
import { browser } from "@/testing/fake-cookies";
import { documentRepository, savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";
import { COMPLETE_DETAILS } from "@/testing/onboarding";

import { GET as openForm } from "../forms/[type]/route";
import { POST as signForm } from "../forms/[type]/signature/route";
import { PATCH } from "./route";

vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

let advisorId: string;

/** A submitted onboarding with its two forms signed. */
beforeEach(async () => {
  savedDocuments.length = 0;
  advisorId = addOnboarding(COMPLETE_DETAILS);
  browser.advisorId = advisorId;
  savedOnboardings.get(advisorId)!.submittedAt = new Date();
  for (const type of ["form_u4", "custodian_package"] as const) {
    const file = Buffer.from("%PDF");
    const signedName = COMPLETE_DETAILS.legalName;
    await documentRepository.add({
      advisorId,
      type,
      status: "signed",
      file,
      fileName: "form.pdf",
      signedName,
    });
  }
});

function correct(details: object): Promise<Response> {
  const body = JSON.stringify({ step: "review", details });
  return PATCH(new Request("http://localhost/api/onboarding", { method: "PATCH", body }));
}

async function readStatuses(response: Response): Promise<Record<string, string>> {
  const { documents } = await response.json();
  return Object.fromEntries(
    documents.map(({ type, status }: { type: string; status: string }) => [type, status]),
  );
}

it("saves a new legal name, and asks to sign both forms again", async () => {
  const response = await correct({ legalName: "Ana Lima" });

  expect(response.status).toBe(200);
  expect(await readStatuses(response)).toMatchObject({
    form_u4: "needed",
    custodian_package: "needed",
  });
  expect(savedOnboardings.get(advisorId)?.details.legalName).toBe("Ana Lima");
});

it("asks to sign again only the form that shows the CRD number", async () => {
  expect(await readStatuses(await correct({ crdNumber: "7654321" }))).toMatchObject({
    form_u4: "needed",
    custodian_package: "signed",
  });
});

it.each([
  { email: "other@example.com" },
  { hasOutsideActivities: false },
  { previousFirm: "Other Firm" },
  { legalName: "Ana Lima", isMoving: false },
  {},
])("answers 422 for %o, and saves nothing", async (details) => {
  const response = await correct(details);

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.alreadySubmitted } });
  expect(savedOnboardings.get(advisorId)?.details).toEqual(COMPLETE_DETAILS);
});

it("answers 422 with a message for a required detail that is empty", async () => {
  const response = await correct({ legalName: " ", crdNumber: "" });

  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({
    error: { code: API_ERROR.incomplete, fields: { legalName: MISSING_TEXTS.legalName } },
  });
  expect(savedOnboardings.get(advisorId)?.details).toEqual(COMPLETE_DETAILS);
});

it("accepts a new signature after the correction, and keeps the old one", async () => {
  await correct({ legalName: "Ana Lima" });
  const context = { params: Promise.resolve({ type: "form_u4" }) };
  const form = await openForm(new NextRequest("http://localhost/api/forms"), context);
  const body = JSON.stringify({
    name: "Ana Lima",
    agreed: true,
    version: form.headers.get(VERSION_HEADER),
  });
  const response = await signForm(
    new Request("http://localhost/api/forms", { method: "POST", body }),
    context,
  );

  expect(response.status).toBe(201);
  expect(await readStatuses(response)).toMatchObject({ form_u4: "signed" });
  const signatures = savedDocuments.filter(({ type }) => type === "form_u4");
  expect(signatures.map(({ signedName }) => signedName)).toEqual(["Ana Souza", "Ana Lima"]);
});
