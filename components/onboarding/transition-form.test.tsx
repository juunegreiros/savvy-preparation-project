import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";

import { TRANSITION_FORM } from "@/lib/onboarding/constants";

import { TransitionForm } from "./transition-form";

const DETAILS = [TRANSITION_FORM.previousFirm, TRANSITION_FORM.lastDay, TRANSITION_FORM.custodian];

it("asks for the three details only after Yes", async () => {
  const user = userEvent.setup();
  render(<TransitionForm />);
  const shownDetails = () => DETAILS.filter((label) => screen.queryByLabelText(label));

  expect(shownDetails()).toEqual([]);

  await user.click(screen.getByRole("radio", { name: TRANSITION_FORM.yes }));
  expect(shownDetails()).toEqual(DETAILS);

  await user.click(screen.getByRole("radio", { name: TRANSITION_FORM.no }));
  expect(shownDetails()).toEqual([]);
});
