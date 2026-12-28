import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { APP_TITLE } from "./constants";
import Home from "./page";

it("shows the app title as the main heading", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1, name: APP_TITLE })).toBeVisible();
});
