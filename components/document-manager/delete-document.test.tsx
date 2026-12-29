import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { DELETE_DOCUMENT, DELETE_REFUSALS } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";
import type { OnboardingState } from "@/lib/onboarding/types";
import { createDocument, createSentFile } from "@/testing/documents";
import { createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { DocumentManager } from "./document-manager";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const fetchMock = vi.fn<typeof fetch>();
const PHOTO_ID = createDocument({ status: "verified" });
const NAME = "Proof of address";

beforeEach(() => vi.stubGlobal("fetch", fetchMock));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

const createAdded = (change: Partial<DocumentState>) =>
  createDocument({ key: "added", name: NAME, type: "other", isRequired: false, ...change });

const createState = (documents: DocumentState[]): OnboardingState => ({
  ...createDraft({}),
  submittedAt: "2026-12-28T21:32:00.000Z",
  documents,
});

/** Opens the three dots of the last document in the table, and returns its Delete. */
async function openMenu(document: DocumentState) {
  const user = userEvent.setup();
  const documents = document.isRequired ? [document] : [PHOTO_ID, document];
  renderWithQueryClient(<DocumentManager initialState={createState(documents)} />);
  const table = within(screen.getByRole("table"));
  await user.click(table.getByRole("button", { name: `Actions of ${document.name}` }));
  return { user, table, item: screen.getByRole("menuitem", { name: /^Delete/ }) };
}

const VERIFIED_BEFORE = [
  createSentFile({ status: "checking" }),
  createSentFile({ status: "verified" }),
];

it.each<[string, DocumentState, string]>([
  ["required", PHOTO_ID, DELETE_REFUSALS.required],
  ["validated", createAdded({ status: "verified" }), DELETE_REFUSALS.validated],
  ["validating", createAdded({ status: "checking" }), DELETE_REFUSALS.validating],
  [
    "validating, with a validated file before",
    createAdded({ status: "checking", history: VERIFIED_BEFORE }),
    DELETE_REFUSALS.validated,
  ],
])("can't delete a document that is %s, and says why", async (_case, document, reason) => {
  const { item } = await openMenu(document);

  expect(item).toHaveAttribute("aria-disabled", "true");
  expect(item).toHaveAttribute("title", reason);
});

it("deletes an added document only after the confirmation", async () => {
  const { user, table, item } = await openMenu(createAdded({ status: "needs_fix" }));
  expect(table.getByText("Added by you")).toBeVisible();
  await user.click(item);
  const dialog = within(screen.getByRole("dialog", { name: `Delete ${NAME}?` }));
  expect(dialog.getByText(DELETE_DOCUMENT.description)).toBeVisible();
  expect(fetchMock).not.toHaveBeenCalled();

  fetchMock.mockImplementation(async () => Response.json(createState([PHOTO_ID])));
  await user.click(dialog.getByRole("button", { name: DELETE_DOCUMENT.label }));

  await waitFor(() => expect(table.queryByText(NAME)).not.toBeInTheDocument());
  expect(table.getByText("Photo ID")).toBeVisible();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(fetchMock.mock.calls[0]).toMatchObject(["/api/documents/added", { method: "DELETE" }]);
});

it("deletes nothing after Cancel", async () => {
  const { user, table, item } = await openMenu(createAdded({}));
  await user.click(item);
  await user.click(screen.getByRole("button", { name: DELETE_DOCUMENT.cancel }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(table.getByText(NAME)).toBeVisible();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("stays open and says so when it can't delete", async () => {
  fetchMock.mockRejectedValue(new Error("No connection"));
  const { user, table, item } = await openMenu(createAdded({}));
  await user.click(item);
  await user.click(screen.getByRole("button", { name: DELETE_DOCUMENT.label }));

  expect(await screen.findByText(DELETE_DOCUMENT.failed)).toBeVisible();
  expect(table.getByText(NAME)).toBeVisible();
});
