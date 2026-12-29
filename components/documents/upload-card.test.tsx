import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { errorResponse } from "@/lib/api/responses";
import { UPLOAD_CARD } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";
import { DRAFT_STATE } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import { UploadCard } from "./upload-card";

const OLD_ID = "6f1f3a4e-6c0e-4b43-9d53-2f0d3c1b7a10";
const UPLOADED: DocumentState = {
  key: "photo_id",
  name: "Photo ID",
  type: "photo_id",
  isRequired: true,
  status: "uploaded",
  file: {
    id: OLD_ID,
    fileName: "old.pdf",
    createdAt: "2026-12-28T21:14:00.000Z",
    signedName: null,
    sizeInBytes: 1_200_000,
  },
  issueCode: null,
  missingStep: null,
  statusChangedAt: "2026-12-28T21:14:00.000Z",
  canCheckAgain: false,
  history: [],
};
const NEW_FILE = new File(["%PDF-1.7 new"], "new.pdf", { type: "application/pdf" });

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

const getInput = () => screen.getByLabelText("Photo ID");

function getSentFile(): FormDataEntryValue | null {
  const body = fetchMock.mock.lastCall?.[1]?.body;
  return body instanceof FormData ? body.get("file") : null;
}

it("keeps the old file when an upload fails, and Try again sends the new one", async () => {
  const user = userEvent.setup();
  renderWithQueryClient(<UploadCard document={UPLOADED} description="Your ID" />);

  fetchMock.mockResolvedValueOnce(errorResponse(API_ERROR.unexpected));
  await user.upload(getInput(), NEW_FILE);

  expect(await screen.findByRole("alert")).toHaveTextContent(UPLOAD_CARD.failed);
  expect(screen.getByText("old.pdf")).toBeVisible();
  expect(screen.getByRole("link", { name: "View Photo ID" })).toHaveAttribute(
    "href",
    `/api/documents/files/${OLD_ID}`,
  );

  fetchMock.mockResolvedValueOnce(Response.json(DRAFT_STATE, { status: 201 }));
  await user.click(screen.getByRole("button", { name: UPLOAD_CARD.tryAgain }));

  await vi.waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(getSentFile()).toMatchObject({ name: "new.pdf" });
});

it("says what is wrong with a file that is not a PDF, and doesn't send it", async () => {
  const user = userEvent.setup({ applyAccept: false });
  renderWithQueryClient(
    <UploadCard document={{ ...UPLOADED, status: "needed", file: null }} description="Your ID" />,
  );

  await user.upload(getInput(), new File(["photo"], "id.jpg", { type: "image/jpeg" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("This file is a JPG. Choose a PDF.");
  expect(screen.queryByRole("button", { name: UPLOAD_CARD.tryAgain })).not.toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
});
