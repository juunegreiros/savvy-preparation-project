import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { errorResponse } from "@/lib/api/responses";
import {
  FIELD_MESSAGES,
  IDENTITY_FORM,
  PAGE_OUTDATED,
  SAVE_FAILED,
  STEP_ACTIONS,
} from "@/lib/onboarding/constants";
import { DRAFT_STATE } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { IdentityForm } from "./identity-form";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

const getEmail = () => screen.getByLabelText(IDENTITY_FORM.email);
const getButton = (name: string) => screen.getByRole("button", { name });

it("keeps the typed values when saving fails, and Try again sends them", async () => {
  const user = userEvent.setup();
  renderWithQueryClient(<IdentityForm initialState={null} />);
  await user.type(getEmail(), DRAFT_STATE.details.email);
  await user.type(screen.getByLabelText(IDENTITY_FORM.city), "Boston");

  fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  await user.click(getButton(STEP_ACTIONS.saveAndContinue));

  expect(await screen.findByRole("alert")).toHaveTextContent(SAVE_FAILED.title);
  expect(getEmail()).toHaveValue(DRAFT_STATE.details.email);
  expect(screen.getByLabelText(IDENTITY_FORM.city)).toHaveValue("Boston");
  expect(push).not.toHaveBeenCalled();

  fetchMock.mockResolvedValueOnce(Response.json(DRAFT_STATE, { status: 201 }));
  await user.click(getButton(SAVE_FAILED.tryAgain));

  await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/onboarding/registration"));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  const [, request] = fetchMock.mock.lastCall!;
  expect(JSON.parse(String(request?.body))).toMatchObject({
    step: "registration",
    details: { email: DRAFT_STATE.details.email, city: "Boston" },
  });
});

it("shows a wrong value under its field, and sends nothing", async () => {
  const user = userEvent.setup();
  renderWithQueryClient(<IdentityForm initialState={null} />);

  await user.click(getButton(STEP_ACTIONS.save));

  expect(getEmail()).toHaveAccessibleDescription(FIELD_MESSAGES.email);
  expect(getEmail()).toHaveFocus();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("offers Reload, and not Try again, when another tab already did the first save", async () => {
  const user = userEvent.setup();
  renderWithQueryClient(<IdentityForm initialState={null} />);

  await user.type(getEmail(), "other@example.com");
  fetchMock.mockResolvedValueOnce(errorResponse(API_ERROR.alreadyStarted));
  await user.click(getButton(STEP_ACTIONS.save));

  expect(await screen.findByRole("alert")).toHaveTextContent(PAGE_OUTDATED.title);
  expect(getButton(PAGE_OUTDATED.reload)).toBeVisible();
  expect(getEmail()).toHaveValue("other@example.com");
  expect(screen.queryByRole("button", { name: SAVE_FAILED.tryAgain })).not.toBeInTheDocument();
});
