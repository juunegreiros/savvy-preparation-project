import { after } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { ADD_DOCUMENT_MESSAGES } from "@/lib/documents/constants";
import { mockProvider } from "@/lib/verification/mock";
import { browser } from "@/testing/fake-cookies";
import { savedAddedDocuments, savedDocuments } from "@/testing/fake-document-repository";
import { addOnboarding, savedOnboardings } from "@/testing/fake-onboarding-repository";

import { POST as sendForValidation } from "./[key]/validation/route";
import { POST } from "./route";

const afterTasks = vi.hoisted((): (() => Promise<void>)[] => []);

vi.mock("next/server", () => ({
  after: vi.fn((task: () => Promise<void>) => afterTasks.push(task)),
}));
vi.mock("next/headers", () => import("@/testing/fake-cookies"));
vi.mock("@/lib/onboarding/repository", () => import("@/testing/fake-onboarding-repository"));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

const PDF = new File(["%PDF-1.7 sample"], "bill.pdf");
const OTHER = { type: "other", name: "Proof of address" };

let advisorId: string;

beforeEach(() => {
  vi.mocked(after).mockClear();
  afterTasks.length = 0;
  savedDocuments.length = 0;
  savedAddedDocuments.length = 0;
  advisorId = addOnboarding();
  savedOnboardings.get(advisorId)!.submittedAt = new Date();
  browser.advisorId = advisorId;
});

afterEach(() => {
  vi.restoreAllMocks();
});

function add(fields: Record<string, string>, file: File | null = PDF): Promise<Response> {
  const body = new FormData();
  Object.entries(fields).forEach(([name, value]) => body.set(name, value));
  if (file) body.set("file", file);
  return POST(new Request("http://localhost/api/documents", { method: "POST", body }));
}

it("adds a document with the name that the advisor gave it, and validates nothing", async () => {
  const response = await add({ type: "other", name: "  Proof of address " });

  expect(response.status).toBe(201);
  expect((await response.json()).documents.at(-1)).toMatchObject({
    name: "Proof of address",
    type: "other",
    isRequired: false,
    status: "uploaded",
    file: { fileName: "bill.pdf" },
  });
  expect(after).not.toHaveBeenCalled();
});

it("adds a type that has its own name, and ignores the name that was sent", async () => {
  const response = await add({ type: "outside_activities_form", name: "Mine" });

  expect(response.status).toBe(201);
  expect((await response.json()).documents.at(-1)).toMatchObject({
    name: "Outside business activities form",
    isRequired: false,
  });
});

it.each<[string, Record<string, string>, File | null, Record<string, string>]>([
  ["no type", {}, PDF, { type: ADD_DOCUMENT_MESSAGES.type }],
  ["a form that the app makes", { type: "form_u4" }, PDF, { type: ADD_DOCUMENT_MESSAGES.type }],
  ["no name", { type: "other" }, PDF, { name: ADD_DOCUMENT_MESSAGES.name }],
  ["only spaces as the name", { ...OTHER, name: "  " }, PDF, { name: ADD_DOCUMENT_MESSAGES.name }],
  [
    "a name with 81 characters",
    { ...OTHER, name: "a".repeat(81) },
    PDF,
    { name: ADD_DOCUMENT_MESSAGES.longName },
  ],
  ["no file", OTHER, null, { file: ADD_DOCUMENT_MESSAGES.file }],
  [
    "a file that is not a PDF",
    OTHER,
    new File(["x"], "bill.heic"),
    { file: "This file is a HEIC. Choose a PDF." },
  ],
])("answers 400 for %s, and saves nothing", async (_case, fields, file, messages) => {
  const response = await add(fields, file);

  expect(response.status).toBe(400);
  const { error } = await response.json();
  expect(error).toMatchObject({ code: API_ERROR.invalidBody });
  expect(error.fields).toEqual(messages);
  expect([...savedDocuments, ...savedAddedDocuments]).toEqual([]);
});

it.each([
  ["that is required", "photo_id", 0],
  ["that the advisor added before", "outside_activities_form", 1],
])("saves a second file, and no second document, for a type %s", async (_case, type, added) => {
  await add({ type });
  const response = await add({ type }, new File(["%PDF-1.7"], "new.pdf"));

  expect(response.status).toBe(201);
  const { documents } = await response.json();
  const ofType = documents.filter((document: { type: string }) => document.type === type);
  expect(ofType).toMatchObject([{ file: { fileName: "new.pdf" }, history: [{}, {}] }]);
  expect(savedAddedDocuments).toHaveLength(added);
});

it("keeps two documents of the type Another document apart, each with its own file", async () => {
  await add(OTHER);
  const response = await add({ ...OTHER, name: "Tax form" }, new File(["%PDF-1.7"], "tax.pdf"));

  expect((await response.json()).documents.slice(-2)).toMatchObject([
    { name: "Proof of address", history: [{ fileName: "bill.pdf" }] },
    { name: "Tax form", history: [{ fileName: "tax.pdf" }] },
  ]);
});

it("saves one document when the browser sends the same one again", async () => {
  const id = crypto.randomUUID();
  await add({ ...OTHER, id });
  const response = await add({ ...OTHER, id });

  expect(response.status).toBe(201);
  expect(savedAddedDocuments).toHaveLength(1);
  expect(savedDocuments).toHaveLength(1);
});

it("saves no document when the upload fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const response = await add(OTHER, new File(["%PDF-1.7"], "fail.pdf"));

  expect(response.status).toBe(500);
  expect([...savedDocuments, ...savedAddedDocuments]).toEqual([]);
});

it.each([
  ["verified", null],
  ["needs_fix", "expired" as const],
])("validates an added document like the others, until it is %s", async (status, issue) => {
  vi.spyOn(mockProvider, "check").mockResolvedValue(issue);
  await add(OTHER);
  const request = new Request("http://localhost/api/documents", { method: "POST" });
  const [{ id: key }] = savedAddedDocuments;
  const response = await sendForValidation(request, { params: Promise.resolve({ key }) });
  expect(response.status).toBe(202);
  await afterTasks[0]();

  expect(savedDocuments[0]).toMatchObject({ status, issueCode: issue });
});

it("answers 422 before the submit, and 404 with no onboarding", async () => {
  savedOnboardings.get(advisorId)!.submittedAt = null;
  const response = await add(OTHER);
  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: API_ERROR.notSubmitted } });

  browser.advisorId = null;
  expect((await add(OTHER)).status).toBe(404);
  expect(savedAddedDocuments).toEqual([]);
});
