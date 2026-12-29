import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ADD_DOCUMENT, ADD_DOCUMENT_MESSAGES, UPLOAD } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";
import type { OnboardingState } from "@/lib/onboarding/types";
import { createDocument } from "@/testing/documents";
import { FakeUploadRequest } from "@/testing/fake-upload-request";
import { createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { DocumentManager } from "./document-manager";

const address = vi.hoisted(() => ({ query: "", push: vi.fn(), replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => address,
  useSearchParams: () => new URLSearchParams(address.query),
}));

const fetchMock = vi.fn<typeof fetch>();
const PHOTO_ID = createDocument({ status: "verified" });
const PDF = new File(["%PDF-1.7"], "bill.pdf");

const createState = (documents: DocumentState[]): OnboardingState => ({
  ...createDraft({}),
  submittedAt: "2026-12-28T21:32:00.000Z",
  documents,
});

beforeEach(() => {
  address.query = "";
  FakeUploadRequest.sent = [];
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("XMLHttpRequest", FakeUploadRequest);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

async function openForm(): Promise<UserEvent> {
  const user = userEvent.setup({ applyAccept: false });
  renderWithQueryClient(<DocumentManager initialState={createState([PHOTO_ID])} />);
  await user.click(screen.getByRole("button", { name: ADD_DOCUMENT.open }));
  return user;
}

const getForm = () => within(screen.getByRole("dialog", { name: ADD_DOCUMENT.title }));
const getTable = () => within(screen.getByRole("table"));
const getLines = () => getTable().getAllByRole("row").slice(1);

const chooseType = (user: UserEvent, name: string) =>
  user.selectOptions(getForm().getByLabelText(ADD_DOCUMENT.type), name);

const chooseFile = (user: UserEvent, file: File) =>
  user.upload(getForm().getByLabelText(ADD_DOCUMENT.file, { selector: "input" }), file);

const submit = (user: UserEvent) =>
  user.click(getForm().getByRole("button", { name: ADD_DOCUMENT.submit }));

/** Adds "Proof of address", and returns its upload. */
async function addProofOfAddress(user: UserEvent): Promise<FakeUploadRequest> {
  await chooseType(user, "Another document");
  await user.type(getForm().getByLabelText(ADD_DOCUMENT.name), " Proof of address ");
  await chooseFile(user, PDF);
  await screen.findByText("bill.pdf");
  await submit(user);
  await waitFor(() => expect(FakeUploadRequest.sent).toHaveLength(1));
  return FakeUploadRequest.sent[0];
}

it.each([
  ["Photo ID", false],
  ["Outside business activities form", false],
  ["Agreement with previous firm", false],
  ["Another document", true],
])("asks for a name with the type %s: %s", async (type, hasName) => {
  const user = await openForm();
  await chooseType(user, type);

  expect(getForm().queryAllByLabelText(ADD_DOCUMENT.name)).toHaveLength(hasName ? 1 : 0);
});

it("says what is missing, and sends nothing", async () => {
  const user = await openForm();
  await submit(user);
  expect(getForm().getByText(ADD_DOCUMENT_MESSAGES.type)).toBeVisible();
  expect(getForm().getByText(ADD_DOCUMENT_MESSAGES.file)).toBeVisible();

  await chooseType(user, "Another document");
  await submit(user);
  expect(getForm().queryByText(ADD_DOCUMENT_MESSAGES.type)).not.toBeInTheDocument();
  expect(getForm().getByText(ADD_DOCUMENT_MESSAGES.name)).toBeVisible();

  await chooseFile(user, new File(["x"], "bill.heic"));
  expect(await getForm().findByText("This file is a HEIC. Choose a PDF.")).toBeVisible();
  expect(FakeUploadRequest.sent).toEqual([]);
});

it("closes the form, shows the upload in a new line, and then the saved document", async () => {
  const user = await openForm();
  const request = await addProofOfAddress(user);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  act(() => request.progress(0.4));
  expect(getLines()[0]).toHaveTextContent(/Proof of address.*Uploading 40%.*bill\.pdf.*Now/);

  expect(request.url).toBe("/api/documents");
  expect(request.body?.get("type")).toBe("other");
  expect(request.body?.get("name")).toBe("Proof of address");
  const saved = createDocument({
    key: String(request.body?.get("id")),
    name: "Proof of address",
    type: "other",
    isRequired: false,
  });
  fetchMock.mockImplementation(async () => Response.json(createState([PHOTO_ID, saved])));
  act(() => request.answer(201, createState([PHOTO_ID, saved])));

  expect(await getTable().findByText("Uploaded")).toBeVisible();
  expect(getLines()).toHaveLength(2);
});

it("tries again with the same document from its details", async () => {
  const user = await openForm();
  const request = await addProofOfAddress(user);
  address.query = `open=${request.body?.get("id")}`;
  act(() => request.loseConnection());

  await user.click(await screen.findByRole("button", { name: UPLOAD.tryAgain }));
  await waitFor(() => expect(FakeUploadRequest.sent).toHaveLength(2));
  const [first, second] = FakeUploadRequest.sent.map(({ body }) => Object.fromEntries(body!));
  expect(second).toEqual(first);
});

it("keeps the line of a failed upload until the advisor removes it", async () => {
  const user = await openForm();
  const request = await addProofOfAddress(user);
  act(() => request.loseConnection());
  expect(await getTable().findByText("Upload failed")).toBeVisible();

  await user.click(getTable().getByRole("button", { name: "Actions of Proof of address" }));
  await user.click(screen.getByRole("menuitem", { name: "Delete" }));
  expect(getLines()).toHaveLength(1);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("sends the file to the line of a type that is already in the table", async () => {
  const user = await openForm();
  await chooseType(user, "Photo ID");
  await chooseFile(user, PDF);
  await screen.findByText("bill.pdf");
  await submit(user);
  await waitFor(() => expect(FakeUploadRequest.sent).toHaveLength(1));

  expect(FakeUploadRequest.sent[0].url).toBe("/api/documents/photo_id/file");
  expect(getLines()).toHaveLength(1);
  expect(getLines()[0]).toHaveTextContent(/Photo ID.*Uploading 0%/);
});
