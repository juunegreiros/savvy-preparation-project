import { act, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { DOCUMENT_LIST } from "@/lib/documents/constants";
import { createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { DocumentList } from "./document-list";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const LONGER_THAN_EVERY_RETRY = 30_000;
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

const getCategory = (name: string) => within(screen.getByRole("region", { name }));

it("shows each document under its category, with a link that opens it", () => {
  renderWithQueryClient(
    <DocumentList initialState={createDraft({ hasOutsideActivities: true, isMoving: false })} />,
  );

  expect(getCategory("Identity").getByText("Photo ID")).toBeVisible();
  const registration = getCategory("Registration and compliance");
  expect(registration.getAllByRole("listitem")).toHaveLength(2);
  expect(registration.getByRole("link", { name: "Open Form U4" })).toHaveAttribute(
    "href",
    "/documents?open=form_u4",
  );
});

it("doesn't show a document that isn't needed, or its category", () => {
  renderWithQueryClient(
    <DocumentList initialState={createDraft({ hasOutsideActivities: false, isMoving: false })} />,
  );

  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByText("Outside business activities form")).not.toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Transition" })).not.toBeInTheDocument();
});

it("reads Validating for a document that is being validated", () => {
  const draft = createDraft({});
  const [photoId, formU4] = draft.documents;
  const documents = [{ ...photoId, status: "checking" as const }, formU4];
  renderWithQueryClient(<DocumentList initialState={{ ...draft, documents }} />);

  expect(getCategory("Identity").getByText("Validating")).toBeVisible();
});

it("says that loading failed, keeps the documents, and loads them with Try again", async () => {
  vi.useFakeTimers();
  const draft = createDraft({});
  const [photoId, formU4] = draft.documents;
  const checking = { ...draft, documents: [{ ...photoId, status: "checking" as const }, formU4] };
  fetchMock.mockRejectedValue(new Error("No connection"));
  renderWithQueryClient(<DocumentList initialState={checking} />);
  await act(() => vi.advanceTimersByTimeAsync(LONGER_THAN_EVERY_RETRY));

  expect(screen.getByRole("alert")).toHaveTextContent(DOCUMENT_LIST.loadFailed);
  expect(screen.getByText("Photo ID")).toBeVisible();

  fetchMock.mockImplementation(async () => Response.json(draft));
  act(() => screen.getByRole("button", { name: DOCUMENT_LIST.tryAgain }).click());
  await act(() => vi.advanceTimersByTimeAsync(0));

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
