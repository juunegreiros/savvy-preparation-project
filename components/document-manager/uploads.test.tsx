import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { DOCUMENT_TABLE, REMOVE_REFUSALS, SEND, UPLOAD } from "@/lib/documents/constants";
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
const NEW_FILE = new File(["%PDF-1.7", new Uint8Array(2_500_000)], "passport.pdf");
const PHOTO = new File(["photo"], "passport.heic");
const VERIFIED = createDocument({ status: "verified" });

beforeEach(() => {
  FakeUploadRequest.sent = [];
  address.query = "open=photo_id";
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("XMLHttpRequest", FakeUploadRequest);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

const createState = (document: DocumentState): OnboardingState => ({
  ...createDraft({}),
  submittedAt: "2026-12-28T21:32:00.000Z",
  documents: [document],
});

function openPage(document: DocumentState) {
  renderWithQueryClient(<DocumentManager initialState={createState(document)} />);
  return userEvent.setup({ applyAccept: false });
}

const getCard = () => within(screen.getByRole("dialog", { name: "Photo ID" }));
const getRow = () => within(within(screen.getByRole("table")).getAllByRole("row")[1]);

async function chooseFile(user: ReturnType<typeof userEvent.setup>, file: File): Promise<void> {
  await user.upload(getCard().getByLabelText("Photo ID", { selector: "input" }), file);
}

it("shows how much was sent in the card and in the table, and then that the file was not sent for validation", async () => {
  const user = openPage(createDocument({ status: "needed" }));
  await chooseFile(user, NEW_FILE);
  const [request] = await waitFor(() => {
    expect(FakeUploadRequest.sent).toHaveLength(1);
    return FakeUploadRequest.sent;
  });
  act(() => request.progress(0.65));

  expect(request.url).toBe("/api/documents/photo_id/file");
  expect(getCard().getByText("1.6 MB of 2.4 MB")).toBeVisible();
  expect(getCard().getByRole("progressbar")).toHaveAttribute("aria-valuetext", "65%");
  expect(
    getCard().getByRole("button", { name: "Remove passport.pdf" }),
  ).toHaveAccessibleDescription(REMOVE_REFUSALS.uploading);
  expect(getCard().getByRole("button", { name: SEND.label })).toBeDisabled();
  expect(getRow().getByText("Uploading 65%")).toBeVisible();
  expect(getRow().getByText(DOCUMENT_TABLE.now)).toBeVisible();
  expect(getRow().queryByRole("link", { name: /passport/ })).not.toBeInTheDocument();

  const saved = createState(createDocument({ status: "uploaded" }));
  fetchMock.mockImplementation(async () => Response.json(saved));
  act(() => request.answer(201, saved));

  expect(await getCard().findByText(UPLOAD.uploadedTitle)).toBeVisible();
  expect(getCard().queryByRole("progressbar")).not.toBeInTheDocument();
  expect(getRow().getByText("Uploaded")).toBeVisible();
});

it.each([
  ["the connection is lost", (request: FakeUploadRequest) => request.loseConnection()],
  [
    "the server fails",
    (request: FakeUploadRequest) =>
      request.answer(500, { error: { code: API_ERROR.unexpected, message: "Something" } }),
  ],
])("keeps the file when %s, and Try again sends it", async (_case, fail) => {
  const user = openPage(VERIFIED);
  await chooseFile(user, NEW_FILE);
  await waitFor(() => expect(FakeUploadRequest.sent).toHaveLength(1));
  act(() => fail(FakeUploadRequest.sent[0]));

  expect(await getCard().findByRole("alert")).toHaveTextContent(UPLOAD.failedTitle);
  expect(getCard().getByText("2.4 MB, not uploaded")).toBeVisible();
  expect(getCard().getByRole("link", { name: "View id.pdf" })).toBeVisible();
  expect(getRow().getByText("Upload failed")).toBeVisible();

  await user.click(getCard().getByRole("button", { name: UPLOAD.tryAgain }));
  await waitFor(() => expect(FakeUploadRequest.sent).toHaveLength(2));
  expect(FakeUploadRequest.sent[1].body?.get("file")).toMatchObject({ name: "passport.pdf" });
  expect(getCard().queryByRole("alert")).not.toBeInTheDocument();
});

it("shows the file before it when a failed upload is removed", async () => {
  const user = openPage(VERIFIED);
  await chooseFile(user, NEW_FILE);
  await waitFor(() => expect(FakeUploadRequest.sent).toHaveLength(1));
  act(() => FakeUploadRequest.sent[0].loseConnection());
  await getCard().findByRole("alert");
  await user.click(getCard().getByRole("button", { name: "Remove passport.pdf" }));

  expect(getCard().queryByRole("alert")).not.toBeInTheDocument();
  expect(getRow().getByText("Verified")).toBeVisible();
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each([
  ["is not a PDF", PHOTO, "passport.heic is not a PDF."],
  [
    "is over 4 MB",
    new File(["%PDF-", new Uint8Array(5 * 1024 * 1024)], "big.pdf"),
    "This file has 5.1 MB. The limit is 4 MB.",
  ],
])("says what is wrong with a file that %s, and sends nothing", async (_case, file, message) => {
  const user = openPage(createDocument({ status: "needed" }));
  await chooseFile(user, file);

  expect(await getCard().findByRole("alert")).toHaveTextContent(message);
  expect(getCard().getByText(UPLOAD.drop)).toBeVisible();
  expect(FakeUploadRequest.sent).toEqual([]);
});

it("takes a file that is dropped on the area", async () => {
  openPage(createDocument({ status: "needed" }));
  const area = getCard().getByText(UPLOAD.drop).parentElement!;
  fireEvent.dragOver(area);
  expect(getCard().getByText(UPLOAD.dropNow)).toBeVisible();

  fireEvent.drop(area, { dataTransfer: { files: [NEW_FILE] } });
  await waitFor(() => expect(FakeUploadRequest.sent).toHaveLength(1));
});

it("uploads from the three dots with no document open, and opens the document for a wrong file", async () => {
  address.query = "";
  const user = openPage(VERIFIED);
  const input = getRow().getByLabelText("Photo ID", { selector: "input" });
  await user.click(getRow().getByRole("button", { name: "Actions of Photo ID" }));
  expect(screen.getByRole("menuitem", { name: "Upload new file" })).toBeEnabled();

  await user.upload(input, NEW_FILE);
  await waitFor(() => expect(getRow().getByText("Uploading 0%")).toBeVisible());
  expect(address.push).not.toHaveBeenCalled();

  await user.upload(input, PHOTO);
  await waitFor(() =>
    expect(address.push).toHaveBeenCalledWith("/documents?open=photo_id", { scroll: false }),
  );
});

it("says that a form is signed in the app, and takes no file for it", async () => {
  address.query = "";
  const user = openPage(createDocument({ type: "form_u4", status: "signed" }));
  await user.click(getRow().getByRole("button", { name: "Actions of Form U4" }));
  const upload = screen.getByRole("menuitem", { name: /^Upload new file/ });

  expect(upload).toHaveAttribute("aria-disabled", "true");
  expect(upload).toHaveAttribute("title", DOCUMENT_TABLE.signInTheApp);
});

const UPLOADED = createDocument({ status: "uploaded" });

it("keeps the file when it can't be sent for validation, and sends it with a second press", async () => {
  const user = openPage(UPLOADED);
  fetchMock.mockRejectedValueOnce(new Error("No connection"));
  await user.click(getCard().getByRole("button", { name: SEND.label }));

  expect(await getCard().findByRole("alert")).toHaveTextContent(SEND.failed);
  expect(getRow().getByText("Uploaded")).toBeVisible();

  const sent = createState({ ...UPLOADED, status: "checking" });
  fetchMock.mockImplementation(async () => Response.json(sent));
  await user.click(getCard().getByRole("button", { name: SEND.label }));

  expect(await getRow().findByText("Validating")).toBeVisible();
  expect(getCard().queryByRole("alert")).not.toBeInTheDocument();
  expect(fetchMock.mock.calls[1]).toMatchObject([
    "/api/documents/photo_id/validation",
    { method: "POST" },
  ]);
});

it("sends from the three dots, and opens the document when that fails", async () => {
  address.query = "";
  const user = openPage(UPLOADED);
  fetchMock.mockRejectedValueOnce(new Error("No connection"));
  await user.click(getRow().getByRole("button", { name: "Actions of Photo ID" }));
  await user.click(screen.getByRole("menuitem", { name: SEND.label }));

  await waitFor(() =>
    expect(address.push).toHaveBeenCalledWith("/documents?open=photo_id", { scroll: false }),
  );
});

it("says in the three dots that there is nothing to send", async () => {
  address.query = "";
  const user = openPage(VERIFIED);
  await user.click(getRow().getByRole("button", { name: "Actions of Photo ID" }));
  const send = screen.getByRole("menuitem", { name: new RegExp(`^${SEND.label}`) });

  expect(send).toHaveAttribute("aria-disabled", "true");
  expect(send).toHaveAttribute("title", SEND.nothingToSend);
});
