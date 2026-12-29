import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";

import { REGISTRATION_FORM } from "@/lib/onboarding/constants";

import { RegistrationForm } from "./registration-form";

it("asks for a description only after Yes", async () => {
  const user = userEvent.setup();
  render(<RegistrationForm />);
  const description = () => screen.queryByLabelText(REGISTRATION_FORM.outsideActivities);

  expect(description()).not.toBeInTheDocument();

  await user.click(screen.getByRole("radio", { name: REGISTRATION_FORM.yes }));
  expect(description()).toBeVisible();

  await user.click(screen.getByRole("radio", { name: REGISTRATION_FORM.no }));
  expect(description()).not.toBeInTheDocument();
});
