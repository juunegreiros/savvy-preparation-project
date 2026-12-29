import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";

import { browser } from "@/testing/fake-cookies";
import { documentRepository, savedDocuments } from "@/testing/fake-document-repository";

import { GET } from "./route";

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
