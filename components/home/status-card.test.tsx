import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import type { DocumentState } from "@/lib/documents/types";
import { ISSUES } from "@/lib/verification/issues";
import { createDraft } from "@/testing/onboarding";

import { StatusCard } from "./status-card";

const SUBMITTED_AT = "2026-12-28T21:32:00.000Z";
const [PHOTO_ID, FORM_U4] = createDraft({}).documents;
const SIGNED: DocumentState = { ...FORM_U4, status: "signed" };

it("shows each problem with its reason, how to fix it, and a link to fix it", () => {
  const documents: DocumentState[] = [
    { ...PHOTO_ID, status: "needs_fix", issueCode: "expired" },
    SIGNED,
  ];
  const state = { ...createDraft({}), status: "action_needed" as const, documents };
  render(<StatusCard state={state} submittedAt={SUBMITTED_AT} />);

  expect(screen.getByRole("status")).toHaveTextContent("Action needed");
  expect(screen.getByText("1 document needs your action.")).toBeVisible();
  const [problem, ...others] = screen.getAllByRole("listitem");
  expect(others).toEqual([]);
  expect(problem).toHaveTextContent(ISSUES.expired.message);
  expect(problem).toHaveTextContent(ISSUES.expired.fix);
  expect(within(problem).getByRole("link", { name: "Fix Photo ID" })).toHaveAttribute(
    "href",
    "/documents?open=photo_id",
  );
});

it("has no list when there is nothing to fix", () => {
  const documents: DocumentState[] = [{ ...PHOTO_ID, status: "verified" }, SIGNED];
  const state = {
    ...createDraft({}),
    status: "complete" as const,
    documents,
    lastUpdate: { at: SUBMITTED_AT, document: { type: "photo_id", status: "verified" } as const },
  };
  render(<StatusCard state={state} submittedAt={SUBMITTED_AT} />);

  expect(screen.getByRole("status")).toHaveTextContent("Complete");
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  expect(screen.getByText(/Photo ID was verified/)).toBeVisible();
});

it("says that a document is being validated", () => {
  const state = {
    ...createDraft({}),
    status: "in_review" as const,
    documents: [{ ...PHOTO_ID, status: "checking" } satisfies DocumentState, SIGNED],
    lastUpdate: { at: SUBMITTED_AT, document: { type: "photo_id", status: "checking" } as const },
  };
  render(<StatusCard state={state} submittedAt={SUBMITTED_AT} />);

  expect(screen.getByText(/We are validating your documents/)).toBeVisible();
  expect(screen.getByText(/Photo ID is being validated/)).toBeVisible();
});

it("asks to send a file that was uploaded and not sent", () => {
  const documents: DocumentState[] = [
    { ...PHOTO_ID, status: "uploaded" },
    { ...FORM_U4, status: "needed", issueCode: "details_changed" },
  ];
  const state = { ...createDraft({}), status: "action_needed" as const, documents };
  render(<StatusCard state={state} submittedAt={SUBMITTED_AT} />);

  expect(screen.getByText("2 documents need your action.")).toBeVisible();
  const [problem] = screen.getAllByRole("listitem");
  expect(problem).toHaveTextContent("Not sent yet.");
  expect(problem).toHaveTextContent("Send it for validation.");
  expect(within(problem).getByRole("link", { name: "Fix Photo ID" })).toBeVisible();
});

it("doesn't show or count a document that the advisor added", () => {
  const added: DocumentState = { ...PHOTO_ID, key: "added", type: "other", isRequired: false };
  const documents: DocumentState[] = [{ ...PHOTO_ID, status: "uploaded" }, SIGNED, added];
  const state = { ...createDraft({}), status: "action_needed" as const, documents };
  render(<StatusCard state={state} submittedAt={SUBMITTED_AT} />);

  expect(screen.getByText("1 document needs your action.")).toBeVisible();
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
});
