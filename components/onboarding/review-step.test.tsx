import { screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { DOCUMENT_STATUS_LABELS, DOCUMENTS } from "@/lib/documents/constants";
import { MISSING_TEXTS, REVIEW } from "@/lib/onboarding/constants";
import { getStep } from "@/lib/onboarding/steps";
import { COMPLETE_DETAILS, createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { ReviewStep } from "./review-step";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

function findRow(text: string): HTMLElement {
  const rows = screen.getAllByRole("listitem").filter((row) => within(row).queryByText(text));
  // A document is in a list inside the row of its step, so the last row is its own.
  return rows[rows.length - 1];
}

it("shows each needed document with its own status", () => {
  const draft = createDraft(COMPLETE_DETAILS);
  const documents = draft.documents.map((document) =>
    document.type === "photo_id" ? { ...document, status: "uploaded" as const } : document,
  );
  renderWithQueryClient(<ReviewStep initialState={{ ...draft, documents }} />);

  expect(findRow(DOCUMENTS.photo_id.name)).toHaveTextContent(DOCUMENT_STATUS_LABELS.uploaded);
  expect(findRow(DOCUMENTS.form_u4.name)).toHaveTextContent(DOCUMENT_STATUS_LABELS.needed);
});

it("links each step, and each missing thing, to the page where it is", () => {
  renderWithQueryClient(<ReviewStep initialState={createDraft({ legalName: "Ana Souza" })} />);
  const getAddress = (name: string) =>
    screen.getByRole("link", { name }).getAttribute("href");

  for (const id of ["identity", "registration", "transition", "documents"] as const) {
    expect(getAddress(getStep(id).name)).toBe(getStep(id).url);
  }
  expect(getAddress(MISSING_TEXTS.city)).toBe(getStep("identity").url);
  expect(getAddress(MISSING_TEXTS.form_u4)).toBe(getStep("documents").url);
  expect(screen.queryByText(MISSING_TEXTS.legalName)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: REVIEW.submit })).toBeDisabled();
});
