import { API_ERROR, type ApiErrorCode } from "@/lib/api/constants";
import { apiErrorSchema, type FieldMessages } from "@/lib/api/responses";

import type { StepId } from "./steps";
import { onboardingStateSchema, type OnboardingState } from "./types";

const ONBOARDING_API = "/api/onboarding";
const SUBMIT_API = `${ONBOARDING_API}/submit`;
const NOT_FOUND = 404;
const TIMEOUT_IN_MILLISECONDS = 15_000;

/** What a save sends: the step to open when the advisor comes back, and the details of the open form. */
export type SaveInput = {
  step: StepId;
  details: Record<string, unknown>;
};

/** The server refused some values. It has one message for each field. */
export class RefusedValuesError extends Error {
  constructor(readonly fields: FieldMessages) {
    super("The server refused some values.");
  }
}

/** The server refused a save. The message is for a person. */
export class RefusedSaveError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** Another tab already did the first save, so this page is older than the saved data. Only a reload helps. */
export class OutdatedPageError extends Error {}

/** Reads the onboarding of this browser, or null when there is none. */
export async function fetchOnboarding(): Promise<OnboardingState | null> {
  const response = await fetch(ONBOARDING_API, {
    signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
  });
  if (response.status === NOT_FOUND) return null;
  if (!response.ok) throw new Error(`Reading the onboarding failed: ${response.status}`);
  return onboardingStateSchema.parse(await response.json());
}

/** Reads the answer of a save: the new state, or an error that says why it was refused. */
export async function readSavedState(response: Response): Promise<OnboardingState> {
  const body: unknown = await response.json();
  if (response.ok) return onboardingStateSchema.parse(body);

  const { error } = apiErrorSchema.parse(body);
  if (error.fields) throw new RefusedValuesError(error.fields);
  if (error.code === API_ERROR.alreadyStarted) throw new OutdatedPageError(error.message);
  throw new RefusedSaveError(error.code, error.message);
}

async function sendOnboarding(
  method: "POST" | "PATCH",
  input: SaveInput,
): Promise<OnboardingState> {
  const response = await fetch(ONBOARDING_API, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}

/** The first save. */
export function createOnboarding(input: SaveInput): Promise<OnboardingState> {
  return sendOnboarding("POST", input);
}

/** Every later save. */
export function updateOnboarding(input: SaveInput): Promise<OnboardingState> {
  return sendOnboarding("PATCH", input);
}

/** Submits the onboarding. */
export async function submitOnboarding(): Promise<OnboardingState> {
  const response = await fetch(SUBMIT_API, {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}
