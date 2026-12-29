import { focusManager } from "@tanstack/react-query";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DOCUMENTS, type DocumentType } from "@/lib/documents/constants";
import type { OnboardingDetails, OnboardingState } from "@/lib/onboarding/types";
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

it("asks for the agreement when moving, and names the previous firm", () => {
  renderStep({ isMoving: true, previousFirm: "Example Wealth" });

  expect(findCard(DOCUMENTS.previous_firm_agreement.name)).toHaveTextContent(
    "Your agreement with Example Wealth",
  );
});

it("doesn't ask for the agreement when not moving", () => {
  renderStep({ isMoving: false });

  expect(findCard(DOCUMENTS.previous_firm_agreement.name)).toBeUndefined();
});

describe("when an older answer arrives last", () => {
  const draft = createDraft({ isMoving: true });
  const pdf = new File(["%PDF-1.7"], "file.pdf", { type: "application/pdf" });
  const requests: { url: string; answer: (state: OnboardingState) => void }[] = [];

  beforeEach(() => {
    requests.length = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        const { promise, resolve } = Promise.withResolvers<Response>();
        requests.push({ url, answer: (state) => resolve(Response.json(state)) });
        return promise;
      }),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    focusManager.setFocused(undefined);
  });

  /** The state on the server after these uploads. */
  function createState(uploaded: DocumentType[]): OnboardingState {
    const documents = draft.documents.map((document) =>
      uploaded.includes(document.type)
        ? {
            ...document,
            status: "uploaded" as const,
            file: {
              id: crypto.randomUUID(),
              fileName: "file.pdf",
              createdAt: "2026-12-28T21:14:00.000Z",
              signedName: null, sizeInBytes: 1_200_000,
            },
          }
        : document,
    );
    return { ...draft, documents };
  }

  async function answer(url: string, state: OnboardingState): Promise<void> {
    await waitFor(() => expect(requests.some((request) => request.url.includes(url))).toBe(true));
    await act(async () => requests.findLast((request) => request.url.includes(url))?.answer(state));
  }

  async function upload(type: DocumentType): Promise<void> {
    await userEvent.upload(screen.getByLabelText(DOCUMENTS[type].name), pdf);
  }

  /** Gives an answer that changes nothing the time to arrive. */
  const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));

  const expectUploaded = (type: DocumentType) =>
    waitFor(() => expect(findCard(DOCUMENTS[type].name)).toHaveTextContent("Uploaded"));

  it("keeps both files of two uploads at the same time", async () => {
    renderStep({ isMoving: true });
    await upload("photo_id");
    await upload("previous_firm_agreement");

    await answer("previous_firm_agreement", createState(["photo_id", "previous_firm_agreement"]));
    await expectUploaded("previous_firm_agreement");
    await answer("photo_id", createState(["photo_id"]));
    await settle();

    await expectUploaded("photo_id");
    await expectUploaded("previous_firm_agreement");
  });

  it("keeps an upload when a read that started before it ends after it", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    renderStep({ isMoving: true });
    vi.setSystemTime(Date.now() + 120_000);
    act(() => focusManager.setFocused(false));
    act(() => focusManager.setFocused(true));
    await waitFor(() => expect(requests).toHaveLength(1));

    await upload("photo_id");
    await answer("photo_id", createState(["photo_id"]));
    await expectUploaded("photo_id");
    await act(async () => requests[0].answer(createState([])));
    await settle();

    await expectUploaded("photo_id");
  });

  it("reads the state again when a file was saved during the save of the step", async () => {
    renderStep({ isMoving: true });
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await upload("photo_id");
    await answer("photo_id", createState(["photo_id"]));
    await expectUploaded("photo_id");

    await act(async () => requests[0].answer(createState([])));
    await waitFor(() => expect(requests).toHaveLength(3));
    await act(async () => requests[2].answer(createState(["photo_id"])));

    await expectUploaded("photo_id");
  });
});
