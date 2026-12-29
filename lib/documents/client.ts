import { RefusedValuesError, readSavedState } from "@/lib/onboarding/client";
import type { OnboardingState } from "@/lib/onboarding/types";

import type { NewDocument } from "./add-document";
import { UPLOAD_FIELD, type DocumentType } from "./constants";
import { findFileProblem } from "./upload";

/** A file takes longer to send than a form. */
const UPLOAD_TIMEOUT_IN_MILLISECONDS = 60_000;
const SAVE_TIMEOUT_IN_MILLISECONDS = 15_000;

function getUploadUrl(documentKey: string): string {
  return `/api/documents/${documentKey}/file`;
}

function createUploadBody(file: File): FormData {
  const body = new FormData();
  body.set(UPLOAD_FIELD, file);
  return body;
}

/** Sends a file, and returns the new state of the onboarding. A file that breaks a rule is never sent. */
export async function uploadDocument(type: DocumentType, file: File): Promise<OnboardingState> {
  const problem = await findFileProblem(file);
  if (problem) throw new RefusedValuesError({ [UPLOAD_FIELD]: problem });

  const response = await fetch(getUploadUrl(type), {
    method: "POST",
    body: createUploadBody(file),
    signal: AbortSignal.timeout(UPLOAD_TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}

type ProgressInput = {
  /** Called with the part of the file that was sent, from 0 to 1. */
  onProgress: (sentPart: number) => void;
};

type SendInput = ProgressInput & { url: string; body: FormData };

/** Sends a body and says how much was sent, which `fetch` can't do. */
function sendWithProgress({ url, body, onProgress }: SendInput): Promise<OnboardingState> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const fail = () => reject(new Error("The upload didn't reach the server."));
    request.open("POST", url);
    request.timeout = UPLOAD_TIMEOUT_IN_MILLISECONDS;
    request.upload.onprogress = ({ loaded, total }) => onProgress(total > 0 ? loaded / total : 0);
    request.onload = () => {
      const response = new Response(request.responseText, { status: request.status });
      readSavedState(response).then(resolve, reject);
    };
    request.onerror = fail;
    request.ontimeout = fail;
    request.onabort = fail;
    request.send(body);
  });
}

type UploadInput = ProgressInput & { documentKey: string; file: File };

/** Uploads a file of a document that exists. Returns the new state of the onboarding. */
export function uploadWithProgress({
  documentKey,
  file,
  onProgress,
}: UploadInput): Promise<OnboardingState> {
  return sendWithProgress({
    url: getUploadUrl(documentKey),
    body: createUploadBody(file),
    onProgress,
  });
}

type AddDocumentInput = ProgressInput & { newDocument: NewDocument; file: File };

/** Adds a document with its first file. Returns the new state of the onboarding. */
export function addDocument({
  newDocument: { id, type, name },
  file,
  onProgress,
}: AddDocumentInput): Promise<OnboardingState> {
  const body = createUploadBody(file);
  body.set("id", id);
  body.set("type", type);
  if (name) body.set("name", name);
  return sendWithProgress({ url: "/api/documents", body, onProgress });
}

/** Removes a file that was not sent for validation, and returns the new state of the onboarding. */
export async function removeFile(fileId: string): Promise<OnboardingState> {
  const response = await fetch(getViewUrl(fileId), {
    method: "DELETE",
    signal: AbortSignal.timeout(SAVE_TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}

/** Deletes an added document with all its files, and returns the new state of the onboarding. */
export async function deleteDocument(documentKey: string): Promise<OnboardingState> {
  const response = await fetch(`/api/documents/${documentKey}`, {
    method: "DELETE",
    signal: AbortSignal.timeout(SAVE_TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}

/** Sends the current file of a document for validation, and returns the new state of the onboarding. */
export async function sendForValidation(documentKey: string): Promise<OnboardingState> {
  const response = await fetch(`/api/documents/${documentKey}/validation`, {
    method: "POST",
    signal: AbortSignal.timeout(SAVE_TIMEOUT_IN_MILLISECONDS),
  });
  return readSavedState(response);
}

/** Starts the check of a document again, and returns the new state of the onboarding. */
export async function restartCheck(documentId: string): Promise<OnboardingState> {
  const response = await fetch(`/api/documents/check/${documentId}`, {
    method: "POST",
    signal: AbortSignal.timeout(SAVE_TIMEOUT_IN_MILLISECONDS),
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
