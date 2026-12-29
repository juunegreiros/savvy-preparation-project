import { screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { DOCUMENTS } from "@/lib/documents/constants";
import type { OnboardingDetails } from "@/lib/onboarding/types";
import { createDraft } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { DocumentsStep } from "./documents-step";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

function renderStep(details: Partial<OnboardingDetails>): void {
  renderWithQueryClient(<DocumentsStep initialState={createDraft(details)} />);
}

function findCard(name: string): HTMLElement | undefined {
  return screen.getAllByRole("listitem").find((card) => within(card).queryByText(name));
}

it("asks for the outside business activities form after Yes, and says why", () => {
  renderStep({ hasOutsideActivities: true });

  expect(findCard(DOCUMENTS.outside_activities_form.name)).toHaveTextContent(
    "Needed because you answered Yes",
  );
});

it("doesn't ask for the outside business activities form after No", () => {
  renderStep({ hasOutsideActivities: false });

  expect(findCard(DOCUMENTS.outside_activities_form.name)).toBeUndefined();
});
