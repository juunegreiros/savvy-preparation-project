import type { FormType } from "@/lib/documents/constants";
import { readSavedState } from "@/lib/onboarding/client";
import type { OnboardingState } from "@/lib/onboarding/types";

import { VERSION_HEADER } from "./constants";
import type { SignatureInput } from "./validation";

const TIMEOUT_IN_MILLISECONDS = 30_000;

export type LoadedForm = {
  file: Blob;
  /** The version of the details in the file. A signature sends it back. */
  version: string;
};

function getFormUrl(type: FormType): string {
  return `/api/forms/${type}`;
}

/** The address that saves a form, not signed yet, on the computer of the advisor. */
export function getFormDownloadUrl(type: FormType): string {
  return `${getFormUrl(type)}?download=1`;
}

/** Reads the PDF of a form, with the details of the advisor in it. */
export async function fetchForm(type: FormType): Promise<LoadedForm> {
  const response = await fetch(getFormUrl(type), {
    signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
  });
  const version = response.headers.get(VERSION_HEADER);
  if (!response.ok || !version) throw new Error(`Reading the form failed: ${response.status}`);
  return { file: await response.blob(), version };
}

/** Signs a form, and returns the new state of the onboarding. */
export async function signForm(type: FormType, input: SignatureInput): Promise<OnboardingState> {
  const response = await fetch(`${getFormUrl(type)}/signature`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}
