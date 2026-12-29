import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { errorResponse } from "@/lib/api/responses";
import {
  DOCUMENT_DRAWER,
  EDIT_DETAILS,
  FILE_ISSUE_CODES,
  UPLOAD_CARD,
} from "@/lib/documents/constants";
import type { DocumentState, SentFile } from "@/lib/documents/types";
import { FORM_CARD } from "@/lib/forms/constants";
import { MISSING_TEXTS, SAVE_FAILED } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { SLOW_CHECK } from "@/lib/verification/constants";
import { ISSUES } from "@/lib/verification/issues";
import { COMPLETE_DETAILS, createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { DocumentDrawer } from "./document-drawer";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const SUBMITTED: OnboardingState = {
  ...createDraft(COMPLETE_DETAILS),
  submittedAt: "2026-12-28T21:32:00.000Z",
  status: "action_needed",
};
const FILE = {
  id: "6f1f3a4e-6c0e-4b43-9d53-2f0d3c1b7a10",
  fileName: "id.pdf",
  createdAt: "2026-12-28T21:10:00.000Z",
  signedName: null,
};

const REJECTED: SentFile = { ...FILE, status: "needs_fix", issueCode: "expired" };

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

function openDrawer(type: DocumentState["type"], change: Partial<DocumentState>) {
  const needed = SUBMITTED.documents.find((item) => item.type === type)!;
  const document = { ...needed, history: [REJECTED], ...change };
  renderWithQueryClient(<DocumentDrawer state={SUBMITTED} document={document} onClose={vi.fn()} />);
  return userEvent.setup();
}

const getEditButton = () => screen.queryByRole("button", { name: DOCUMENT_DRAWER.edit });
const getNewFileInput = () => screen.getByLabelText("Photo ID", { selector: "input" });

it.each(FILE_ISSUE_CODES)("shows the message and the fix for “%s”", (issueCode) => {
  openDrawer("photo_id", { status: "needs_fix", issueCode, file: FILE });

  expect(screen.getByText(ISSUES[issueCode].message)).toBeVisible();
  expect(screen.getByText(ISSUES[issueCode].fix)).toBeVisible();
  expect(screen.getByRole("button", { name: /^Upload a new file/ })).toBeVisible();
  expect(getEditButton() !== null).toBe(issueCode === "mismatch");
});

it("asks to sign again a form whose details changed", () => {
  openDrawer("form_u4", { status: "needed", issueCode: "details_changed" });

  expect(screen.getByText(ISSUES.details_changed.fix)).toBeVisible();
  expect(screen.getByRole("button", { name: FORM_CARD.readAndSign })).toBeVisible();
  expect(getEditButton()).not.toBeInTheDocument();
});

it("shows who signed a form, and nothing to fix", () => {
  openDrawer("form_u4", { status: "signed", file: { ...FILE, signedName: "Ana B. Souza" } });

  expect(screen.getByText("Ana B. Souza")).toBeVisible();
  expect(screen.queryByRole("button", { name: FORM_CARD.readAndSign })).not.toBeInTheDocument();
});

it("keeps the rejected file when the upload of a new one fails, and offers Try again", async () => {
  const user = openDrawer("photo_id", { status: "needs_fix", issueCode: "expired", file: FILE });
  fetchMock.mockResolvedValueOnce(errorResponse(API_ERROR.unexpected));
  await user.upload(getNewFileInput(), new File(["%PDF-1.7"], "new.pdf"));

  expect(await screen.findByText(UPLOAD_CARD.failed)).toBeVisible();
  expect(screen.getByRole("button", { name: UPLOAD_CARD.tryAgain })).toBeVisible();
  expect(screen.getByRole("link", { name: `View ${FILE.fileName}` })).toBeVisible();
});

it("offers Validate again only when the validation is slow, and says when that fails", async () => {
  const user = openDrawer("photo_id", { status: "checking", file: FILE, canCheckAgain: true });
  fetchMock.mockRejectedValueOnce(new Error("No connection"));
  await user.click(screen.getByRole("button", { name: SLOW_CHECK.checkAgain }));

  expect(await screen.findByText(SLOW_CHECK.failed)).toBeVisible();
  expect(fetchMock.mock.lastCall?.[0]).toBe(`/api/documents/check/${FILE.id}`);
});

it("has no message while a check is not slow", () => {
  openDrawer("photo_id", { status: "checking", file: FILE });

  expect(screen.queryByText(SLOW_CHECK.title)).not.toBeInTheDocument();
});

it("corrects a detail: refuses an empty one, keeps what was typed after a failure, and closes after the save", async () => {
  const user = openDrawer("photo_id", { status: "needs_fix", issueCode: "mismatch", file: FILE });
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
