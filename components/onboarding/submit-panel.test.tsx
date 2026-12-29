import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { errorResponse } from "@/lib/api/responses";
import {
  MISSING_TEXTS,
  PAGES,
  REVIEW,
  SUBMIT_FAILED,
  SUBMIT_REFUSED,
  SUBMITTED,
} from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { COMPLETE_DETAILS, createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { ReviewStep } from "./review-step";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => {
  const router = { push: vi.fn(), replace };
  return { useRouter: () => router };
});

const COMPLETE: OnboardingState = { ...createDraft(COMPLETE_DETAILS), missing: [] };
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  replace.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

async function submit(): Promise<void> {
  renderWithQueryClient(<ReviewStep initialState={COMPLETE} />);
  await userEvent.click(screen.getByRole("button", { name: REVIEW.submit }));
}

it("shows the success message, and its button opens Home", async () => {
  fetchMock.mockResolvedValue(
    Response.json({ ...COMPLETE, submittedAt: new Date().toISOString() }),
  );
  await submit();

  expect(await screen.findByRole("dialog", { name: SUBMITTED.title })).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: SUBMITTED.goHome }));
  expect(replace).toHaveBeenCalledWith(PAGES.home);
});

it("says that it failed, submits nothing, and can try again", async () => {
  fetchMock.mockRejectedValue(new TypeError("No connection"));
  await submit();

  expect(await screen.findByRole("alert")).toHaveTextContent(SUBMIT_FAILED.title);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  fetchMock.mockClear();
  await userEvent.click(screen.getByRole("button", { name: SUBMIT_FAILED.tryAgain }));
  await waitFor(() =>
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/onboarding/submit",
      expect.objectContaining({ method: "POST" }),
    ),
  );
});

it("shows what is missing when the server finds something that this page did not know", async () => {
  const missing: OnboardingState["missing"] = [{ step: "documents", name: "form_u4" }];
  fetchMock.mockImplementation(async (url) =>
    url === "/api/onboarding/submit"
      ? errorResponse(API_ERROR.incomplete, { form_u4: MISSING_TEXTS.form_u4 })
      : Response.json({ ...COMPLETE, missing }),
  );
  await submit();

  expect(await screen.findByRole("link", { name: MISSING_TEXTS.form_u4 })).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent(SUBMIT_REFUSED.title);
  expect(screen.getByRole("button", { name: REVIEW.submit })).toBeDisabled();
});
