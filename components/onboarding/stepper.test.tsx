import { screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { STEPPER } from "@/lib/onboarding/constants";
import { getStep, STEPS } from "@/lib/onboarding/steps";
import { DRAFT_STATE } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { Stepper } from "./stepper";

vi.mock("next/navigation", () => ({
  usePathname: () => "/onboarding/transition",
}));

it("shows a link to each of the five steps, in order", () => {
  renderWithQueryClient(<Stepper initialState={null} />);

  const links = within(screen.getByRole("navigation")).getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual(STEPS.map((step) => step.url));
});

it("marks only the open step", () => {
  renderWithQueryClient(<Stepper initialState={null} />);

  const openLinks = screen.getAllByRole("link", { current: "step" });
  expect(openLinks).toHaveLength(1);
  expect(openLinks[0]).toHaveAccessibleName(getStep("transition").name);
});

it("says in words that a step is complete", () => {
  renderWithQueryClient(<Stepper initialState={{ ...DRAFT_STATE, completeSteps: ["identity"] }} />);

  expect(
    screen.getByRole("link", {
      name: `${getStep("identity").name}, ${STEPPER.complete}`,
    }),
  ).toBeVisible();
  expect(screen.getAllByRole("link", { name: new RegExp(STEPPER.complete) })).toHaveLength(1);
});
