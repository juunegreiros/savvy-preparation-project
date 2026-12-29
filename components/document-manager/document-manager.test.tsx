import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { getDownloadUrl } from "@/lib/documents/client";
import { DOCUMENT_LIST, EMPTY_FILTER_TEXTS } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";
import { createDocument, createSentFile } from "@/testing/documents";
import { createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { DocumentManager } from "./document-manager";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const LONGER_THAN_EVERY_RETRY = 30_000;
const fetchMock = vi.fn<typeof fetch>();

const VERIFIED_ID = createDocument({ status: "verified" });
const NEEDED_AGREEMENT = createDocument({ type: "previous_firm_agreement", status: "needed" });

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

function openPage(documents: DocumentState[]) {
  renderWithQueryClient(<DocumentManager initialState={{ ...createDraft({}), documents }} />);
  return userEvent.setup();
}

// The simulated browser has no width, so the list of the phone is on the page too.
const getTable = () => within(screen.getByRole("table", { name: "Your documents" }));
const getLines = () => getTable().getAllByRole("row").slice(1);

it("opens a document with its name, and downloads its file with the name of the file", () => {
  const current = createSentFile({ fileName: "new.pdf" });
  const history = [current, createSentFile(), createSentFile(), createSentFile()];
  openPage([createDocument({ file: current, history })]);
  const table = getTable();

  expect(table.getByRole("link", { name: "Photo ID" })).toHaveAttribute(
    "href",
    "/documents?open=photo_id",
  );
  expect(table.getByRole("link", { name: "Download new.pdf" })).toHaveAttribute(
    "href",
    getDownloadUrl(current.id),
  );
  expect(table.getByRole("link", { name: "+3" })).toHaveAccessibleDescription("3 earlier files");
});

it("has no file link and no count for a document with nothing sent", () => {
  openPage([NEEDED_AGREEMENT]);

  expect(getTable().getAllByRole("link")).toHaveLength(1);
});

it("doesn't show a document that isn't needed", () => {
  renderWithQueryClient(
    <DocumentManager initialState={createDraft({ hasOutsideActivities: false, isMoving: false })} />,
  );

  expect(getLines()).toHaveLength(2);
  expect(screen.queryByText("Outside business activities form")).not.toBeInTheDocument();
});

it("starts with what needs action, sorts by a column, and reverses it with a second press", async () => {
  const user = openPage([VERIFIED_ID, NEEDED_AGREEMENT]);
  const getHeader = (name: string) => getTable().getByRole("columnheader", { name });
  expect(getHeader("Status")).toHaveAttribute("aria-sort", "ascending");
  expect(getLines()[0]).toHaveTextContent(NEEDED_AGREEMENT.name);

  await user.click(getTable().getByRole("button", { name: "Document" }));
  expect(getHeader("Document")).toHaveAttribute("aria-sort", "ascending");
  expect(getHeader("Status")).not.toHaveAttribute("aria-sort");
  expect(getLines()[0]).toHaveTextContent(NEEDED_AGREEMENT.name);

  await user.click(getTable().getByRole("button", { name: "Document" }));
  expect(getHeader("Document")).toHaveAttribute("aria-sort", "descending");
  expect(getLines()[0]).toHaveTextContent(VERIFIED_ID.name);
});

it("filters by status, with the count in each chip, and says when a filter is empty", async () => {
  const user = openPage([VERIFIED_ID, NEEDED_AGREEMENT]);
  expect(screen.getByRole("radio", { name: "All 2" })).toBeChecked();

  await user.click(screen.getByRole("radio", { name: "Done 1" }));
  expect(getLines()).toHaveLength(1);
  expect(getLines()[0]).toHaveTextContent(VERIFIED_ID.name);

  await user.click(screen.getByRole("radio", { name: "Validating 0" }));
  expect(getTable().getByText(EMPTY_FILTER_TEXTS.validating)).toBeVisible();
});

it("says what to do about a status to a person who uses the keyboard", () => {
  openPage([createDocument({ status: "needs_fix", issueCode: "expired" })]);
  const status = getTable().getByText("Needs fix").closest("[tabindex='0']");

  expect(status).toHaveAccessibleDescription("Your document has expired. Upload a current one.");
});

it("opens the details from the three dots", async () => {
  const user = openPage([VERIFIED_ID]);
  await user.click(getTable().getByRole("button", { name: "Actions of Photo ID" }));
  await user.click(screen.getByRole("menuitem", { name: "See details" }));

  expect(push).toHaveBeenCalledWith("/documents?open=photo_id", { scroll: false });
});

it("says that loading failed, keeps the documents, and loads them with Try again", async () => {
  vi.useFakeTimers();
  const checking = createDocument({ status: "checking" });
  fetchMock.mockRejectedValue(new Error("No connection"));
  openPage([checking]);
  expect(getTable().getByText("Validating")).toBeVisible();
  await act(() => vi.advanceTimersByTimeAsync(LONGER_THAN_EVERY_RETRY));

  expect(screen.getByRole("alert")).toHaveTextContent(DOCUMENT_LIST.loadFailed);
  expect(getTable().getByText("Photo ID")).toBeVisible();

  fetchMock.mockImplementation(async () => Response.json(createDraft({})));
  act(() => screen.getByRole("button", { name: DOCUMENT_LIST.tryAgain }).click());
  await act(() => vi.advanceTimersByTimeAsync(0));

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
