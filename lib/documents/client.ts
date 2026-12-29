import { RefusedValuesError, readSavedState } from "@/lib/onboarding/client";
import type { OnboardingState } from "@/lib/onboarding/types";

import { UPLOAD_FIELD, type DocumentType } from "./constants";
import { findFileProblem } from "./upload";

/** A file takes longer to send than a form. */
const UPLOAD_TIMEOUT_IN_MILLISECONDS = 60_000;
const CHECK_TIMEOUT_IN_MILLISECONDS = 15_000;

/** Sends a file, and returns the new state of the onboarding. A file that breaks a rule is never sent. */
export async function uploadDocument(type: DocumentType, file: File): Promise<OnboardingState> {
  const problem = await findFileProblem(file);
  if (problem) throw new RefusedValuesError({ [UPLOAD_FIELD]: problem });

  const body = new FormData();
  body.set(UPLOAD_FIELD, file);
  const response = await fetch(`/api/documents/${type}/file`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(UPLOAD_TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}

/** Starts the check of a document again, and returns the new state of the onboarding. */
export async function restartCheck(documentId: string): Promise<OnboardingState> {
  const response = await fetch(`/api/documents/check/${documentId}`, {
    method: "POST",
    signal: AbortSignal.timeout(CHECK_TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}

/** The address that shows a saved file. */
export function getViewUrl(documentId: string): string {
  return `/api/documents/files/${documentId}`;
}

/** The address that saves a file on the computer of the advisor. */
export function getDownloadUrl(documentId: string): string {
  return `${getViewUrl(documentId)}?download=1`;
}
