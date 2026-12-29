import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { errorResponse } from "@/lib/api/responses";
import { SIGN_DRAWER, SIGNATURE, VERSION_HEADER } from "@/lib/forms/constants";
import { DRAFT_STATE } from "@/testing/onboarding";
import { renderWithQueryClient } from "@/testing/render-with-query-client";

import type { PdfReader } from "./pdf-reader";
import { SignDrawer } from "./sign-drawer";

type ReaderProps = Parameters<typeof PdfReader>[0];

// The simulated browser can't draw a PDF. The test says when the pages are on the screen.
const { reader } = vi.hoisted(() => ({ reader: { props: null as ReaderProps | null } }));
vi.mock("next/dynamic", () => ({
  default: () =>
    function FakeReader(props: ReaderProps) {
      reader.props = props;
      return <p>The pages of the form</p>;
    },
}));

const WRONG_NAME = "Type your legal name exactly: Ana Souza";
const fetchMock = vi.fn<typeof fetch>();
const onClose = vi.fn();

const createForm = () => new Response("%PDF-1.7", { headers: { [VERSION_HEADER]: "version-1" } });
const getSignature = () => screen.queryByRole("heading", { name: SIGNATURE.title });

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValueOnce(createForm());
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

async function openDrawer(): Promise<void> {
  renderWithQueryClient(<SignDrawer type="form_u4" onClose={onClose} />);
  await screen.findByText("The pages of the form");
}

async function signAs(name: string): Promise<void> {
  const user = userEvent.setup();
  await user.clear(screen.getByLabelText(SIGNATURE.name));
  await user.type(screen.getByLabelText(SIGNATURE.name), name);
  if (!screen.getByRole<HTMLInputElement>("checkbox").checked) {
    await user.click(screen.getByRole("checkbox"));
  }
  await user.click(screen.getByRole("button", { name: "Sign Form U4" }));
}

it("shows the signature only after the pages load", async () => {
  await openDrawer();
  expect(getSignature()).not.toBeInTheDocument();

  act(() => reader.props?.onReady());
  expect(getSignature()).toBeVisible();
});

it("shows an error with a retry and no signature when the form doesn't open", async () => {
  await openDrawer();
  act(() => reader.props?.onError());

  expect(await screen.findByRole("alert")).toHaveTextContent(SIGN_DRAWER.loadFailed);
  expect(getSignature()).not.toBeInTheDocument();

  fetchMock.mockResolvedValueOnce(createForm());
  await userEvent.click(screen.getByRole("button", { name: SIGN_DRAWER.tryAgain }));
  expect(await screen.findByText("The pages of the form")).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("shows the message of a wrong name, and closes after the right one", async () => {
  await openDrawer();
  act(() => reader.props?.onReady());

  fetchMock.mockResolvedValueOnce(errorResponse(API_ERROR.wrongName, { name: WRONG_NAME }));
  await signAs("Ana");
  expect(await screen.findByText(WRONG_NAME)).toBeVisible();
  expect(onClose).not.toHaveBeenCalled();

  fetchMock.mockResolvedValueOnce(Response.json(DRAFT_STATE, { status: 201 }));
  await signAs("Ana Souza");
  await vi.waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  expect(JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body))).toEqual({
    name: "Ana Souza",
    agreed: true,
    version: "version-1",
  });
});

it("opens the form again when the details changed in another tab", async () => {
  await openDrawer();
  act(() => reader.props?.onReady());

  fetchMock.mockResolvedValueOnce(errorResponse(API_ERROR.formChanged));
  fetchMock.mockResolvedValueOnce(createForm());
  await signAs("Ana Souza");

  expect(await screen.findByText(SIGN_DRAWER.formChanged)).toBeVisible();
  await screen.findByText("The pages of the form");
  expect(getSignature()).not.toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();
});
