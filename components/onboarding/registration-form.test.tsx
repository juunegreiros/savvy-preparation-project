import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { REGISTRATION_FORM } from "@/lib/onboarding/constants";
import { DRAFT_STATE } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { RegistrationForm } from "./registration-form";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

it("asks for a description only after Yes", async () => {
  const user = userEvent.setup();
  renderWithQueryClient(<RegistrationForm initialState={DRAFT_STATE} />);
  const description = () => screen.queryByLabelText(REGISTRATION_FORM.outsideActivities);

  expect(description()).not.toBeInTheDocument();

  await user.click(screen.getByRole("radio", { name: REGISTRATION_FORM.yes }));
  expect(description()).toBeVisible();

  await user.click(screen.getByRole("radio", { name: REGISTRATION_FORM.no }));
  expect(description()).not.toBeInTheDocument();
});
