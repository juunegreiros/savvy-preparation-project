import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { INITIAL_SCREEN } from "@/lib/onboarding/constants";

import { InitialScreen } from "./initial-screen";

it("shows the main heading, and Sign up opens the Identity step", () => {
  render(<InitialScreen />);

  expect(screen.getByRole("heading", { level: 1, name: INITIAL_SCREEN.title })).toBeVisible();
  expect(screen.getByRole("link", { name: INITIAL_SCREEN.signUp })).toHaveAttribute(
    "href",
    "/onboarding/identity",
  );
});
