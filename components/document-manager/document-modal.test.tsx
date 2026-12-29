import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { getDownloadUrl, getViewUrl } from "@/lib/documents/client";
import {
  DOCUMENT_DETAILS,
  EDIT_DETAILS,
  FILE_ISSUE_CODES,
  REMOVE_REFUSALS,
  UPLOAD,
} from "@/lib/documents/constants";
import { getDocumentLine } from "@/lib/documents/table";
import type { DocumentState } from "@/lib/documents/types";
import { FORM_CARD } from "@/lib/forms/constants";
import { MISSING_TEXTS, SAVE_FAILED } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { SLOW_CHECK, VALIDATING } from "@/lib/verification/constants";
import { ISSUES } from "@/lib/verification/issues";
import { createDocument, createSentFile } from "@/testing/documents";
import { COMPLETE_DETAILS, createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { DocumentModal } from "./document-modal";
import { useUploads } from "./use-uploads";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const SUBMITTED: OnboardingState = {
  ...createDraft(COMPLETE_DETAILS),
  submittedAt: "2026-12-28T21:32:00.000Z",
  status: "action_needed",
};
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

function OpenDocument({ document }: { document: DocumentState }) {
  const uploads = useUploads();
  const line = getDocumentLine(document, uploads.running[document.key]);
  return <DocumentModal state={SUBMITTED} line={line} uploads={uploads} onClose={vi.fn()} />;
}

function openDocument(change: Partial<DocumentState>) {
  renderWithQueryClient(<OpenDocument document={createDocument(change)} />);
  return userEvent.setup();
}

const getEditButton = () => screen.queryByRole("button", { name: DOCUMENT_DETAILS.edit });

it.each(FILE_ISSUE_CODES)("shows the message and the fix for “%s”", (issueCode) => {
  openDocument({ status: "needs_fix", issueCode });

  expect(screen.getByText(ISSUES[issueCode].message)).toBeVisible();
  expect(screen.getByText(ISSUES[issueCode].fix)).toBeVisible();
  expect(screen.getByRole("button", { name: /^Upload new file/ })).toBeVisible();
  expect(getEditButton() !== null).toBe(issueCode === "mismatch");
});

it("asks to sign again a form whose details changed", () => {
  const oldFile = createSentFile({ status: "signed", issueCode: "details_changed" });
  openDocument({
    type: "form_u4",
    status: "needed",
    issueCode: "details_changed",
    file: null,
    history: [oldFile],
  });

  expect(screen.getByText(ISSUES.details_changed.fix)).toBeVisible();
  expect(screen.getByRole("button", { name: FORM_CARD.readAndSign })).toBeVisible();
  expect(screen.getByRole("link", { name: `View ${oldFile.fileName}` })).toBeVisible();
  expect(getEditButton()).not.toBeInTheDocument();
});

it("shows who signed a form, and nothing to fix", () => {
  const file = createSentFile({ status: "signed", signedName: "Ana B. Souza" });
  openDocument({ type: "form_u4", status: "signed", file, history: [file] });

  expect(screen.getByText(/signed by Ana B\. Souza/)).toBeVisible();
  expect(screen.queryByRole("button", { name: FORM_CARD.readAndSign })).not.toBeInTheDocument();
});

it("offers Validate again only when the validation is slow, and says when that fails", async () => {
  const file = createSentFile({ status: "checking" });
  const user = openDocument({ status: "checking", canCheckAgain: true, file, history: [file] });
  fetchMock.mockRejectedValueOnce(new Error("No connection"));
  await user.click(screen.getByRole("button", { name: SLOW_CHECK.checkAgain }));

  expect(await screen.findByText(SLOW_CHECK.failed)).toBeVisible();
  expect(fetchMock.mock.lastCall?.[0]).toBe(`/api/documents/check/${file.id}`);
});

it("says that nothing is left to do while a validation is not slow", () => {
  openDocument({ status: "checking" });

  expect(screen.getByText(VALIDATING.title)).toBeVisible();
  expect(screen.queryByRole("button", { name: SLOW_CHECK.checkAgain })).not.toBeInTheDocument();
});

it("corrects a detail: refuses an empty one, keeps what was typed after a failure, and closes after the save", async () => {
  const user = openDocument({ status: "needs_fix", issueCode: "mismatch" });
  await user.click(getEditButton()!);
  const modal = within(screen.getByRole("dialog", { name: EDIT_DETAILS.title }));
  const name = modal.getByLabelText(/^Legal name/);
  const save = modal.getByRole("button", { name: EDIT_DETAILS.save });

  await user.clear(name);
  await user.click(save);
  expect(await modal.findByText(MISSING_TEXTS.legalName)).toBeVisible();
  expect(fetchMock).not.toHaveBeenCalled();

  await user.type(name, "Ana Lima");
  fetchMock.mockRejectedValueOnce(new Error("No connection"));
  await user.click(save);
  expect(await screen.findByText(SAVE_FAILED.title)).toBeVisible();
  expect(name).toHaveValue("Ana Lima");

  fetchMock.mockResolvedValueOnce(Response.json(SUBMITTED));
  await user.click(save);
  await vi.waitFor(() =>
    expect(screen.queryByRole("dialog", { name: EDIT_DETAILS.title })).not.toBeInTheDocument(),
  );
  expect(JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body)).details).toMatchObject({
    legalName: "Ana Lima",
    crdNumber: COMPLETE_DETAILS.crdNumber,
  });
});

it("lists only the earlier files, newest first, each with what happened to it and its own links", () => {
  const current = createSentFile({ fileName: "current.pdf", status: "verified" });
  const replaced = createSentFile({ fileName: "replaced.pdf", status: "checking" });
  const outdated = createSentFile({ fileName: "outdated.pdf", status: "verified" });
  const rejected = createSentFile({
    fileName: "rejected.pdf",
    status: "needs_fix",
    issueCode: "expired",
  });
  const history = [current, replaced, outdated, rejected];
  openDocument({ status: "verified", file: current, history });

  const items = within(screen.getByRole("region", { name: DOCUMENT_DETAILS.earlierFiles }))
    .getAllByRole("listitem");
  expect(items.map((item) => item.textContent)).toEqual([
    expect.stringMatching(/^replaced\.pdfNot validated.*A newer file was sent\./),
    expect.stringMatching(/^outdated\.pdfOutdated.*A newer file was sent\./),
    expect.stringMatching(/^rejected\.pdfRejected.*Your document has expired\./),
  ]);
  expect(within(items[2]).getByRole("link", { name: "View rejected.pdf" })).toHaveAttribute(
    "href",
    getViewUrl(rejected.id),
  );
  expect(within(items[2]).getByRole("link", { name: "Download rejected.pdf" })).toHaveAttribute(
    "href",
    getDownloadUrl(rejected.id),
  );
});

it("has no Earlier files for a document with one file", () => {
  openDocument({ status: "verified" });

  expect(screen.queryByText(DOCUMENT_DETAILS.earlierFiles)).not.toBeInTheDocument();
});

it.each<[string, Partial<DocumentState>, string]>([
  ["validating", { status: "checking" }, REMOVE_REFUSALS.validating],
  ["rejected", { status: "needs_fix", issueCode: "expired" }, REMOVE_REFUSALS.rejected],
  ["verified", { status: "verified" }, REMOVE_REFUSALS.verified],
  ["signed", { type: "form_u4", status: "signed" }, REMOVE_REFUSALS.signed],
])("says why a file that is %s can't be removed", (_name, change, refusal) => {
  openDocument(change);
  const remove = screen.getByRole("button", { name: "Remove id.pdf" });

  expect(remove).toHaveAttribute("aria-disabled", "true");
  expect(remove).toHaveAccessibleDescription(refusal);
});

it("opens the form in place of the details, and brings them back when it closes", async () => {
  fetchMock.mockReturnValue(new Promise(() => {}));
  const user = openDocument({ type: "form_u4", status: "needed", issueCode: "details_changed" });

  await user.click(screen.getByRole("button", { name: "Read and sign" }));
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  expect(screen.queryByText("Your details changed.")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.getByText("Your details changed.")).toBeVisible();
});

it.each<[string, Partial<DocumentState>]>([
  ["validating", { status: "checking" }],
  ["rejected", { status: "needs_fix", issueCode: "expired" }],
  ["verified", { status: "verified" }],
])("takes a new file for a document that is %s", (_name, change) => {
  openDocument(change);

  expect(screen.getByRole("button", { name: /^Upload new file/ })).toBeVisible();
});

it("says that an uploaded file was not sent, and removes it", async () => {
  const file = createSentFile({ status: "uploaded" });
  const user = openDocument({ status: "uploaded", file, history: [file] });
  expect(screen.getByText(UPLOAD.uploadedTitle)).toBeVisible();

  fetchMock.mockRejectedValueOnce(new Error("No connection"));
  await user.click(screen.getByRole("button", { name: "Remove id.pdf" }));

  expect(await screen.findByText(UPLOAD.removeFailed)).toBeVisible();
  expect(fetchMock.mock.lastCall).toMatchObject([
    `/api/documents/files/${file.id}`,
    { method: "DELETE" },
  ]);
});
