import "server-only";

import { API_ERROR } from "@/lib/api/constants";
import { getOnboarding } from "@/lib/onboarding/service";
import type { OnboardingState } from "@/lib/onboarding/types";
import { getSlowCheckLimit } from "@/lib/verification/rules";
import { startChecks } from "@/lib/verification/service";

import { DEMO_FAILURE_NAME, type DocumentType } from "./constants";
import { documentRepository, type DocumentFile } from "./repository";

type SaveFileError = typeof API_ERROR.notFound | typeof API_ERROR.documentNotNeeded;

type RemoveFileError =
  | typeof API_ERROR.notFound
  | typeof API_ERROR.notSubmitted
  | typeof API_ERROR.fileNotRemovable;

type SendError =
  | typeof API_ERROR.notFound
  | typeof API_ERROR.notSubmitted
  | typeof API_ERROR.nothingToSend;

type CheckAgainError = typeof API_ERROR.notFound | typeof API_ERROR.checkRunning;

/** The new state of the onboarding, or why the change was refused. */
type ChangeResult<Refusal> =
  { ok: true; state: OnboardingState } | { ok: false; error: Refusal | typeof API_ERROR.notFound };

type UploadInput = {
  advisorId: string;
  type: DocumentType;
  file: File;
};

async function readNewState(advisorId: string): Promise<ChangeResult<never>> {
  const state = await getOnboarding(advisorId);
  return state ? { ok: true, state } : { ok: false, error: API_ERROR.notFound };
}

/** Saves an uploaded file as the current one of its document. The files before it stay. Nothing is validated until the advisor sends it. */
export async function saveFile({
  advisorId,
  type,
  file,
}: UploadInput): Promise<ChangeResult<SaveFileError>> {
  const onboarding = await getOnboarding(advisorId);
  if (!onboarding) return { ok: false, error: API_ERROR.notFound };
  if (!onboarding.documents.some((document) => document.type === type)) {
    return { ok: false, error: API_ERROR.documentNotNeeded };
  }
  if (file.name.toLowerCase().includes(DEMO_FAILURE_NAME)) {
    throw new Error(`Demo: a file name with "${DEMO_FAILURE_NAME}" makes the upload fail.`);
  }

  await documentRepository.add({
    advisorId,
    type,
    status: "uploaded",
    file: Buffer.from(await file.arrayBuffer()),
    fileName: file.name,
  });
  return readNewState(advisorId);
}

/** Removes the current file of a document, when it was not sent for validation. The file before it is the current one again. */
export async function removeFile(
  advisorId: string,
  fileId: string,
): Promise<ChangeResult<RemoveFileError>> {
  const onboarding = await getOnboarding(advisorId);
  const saved = await documentRepository.list(advisorId);
  if (!onboarding || !saved.some(({ id }) => id === fileId)) {
    return { ok: false, error: API_ERROR.notFound };
  }
  if (!onboarding.submittedAt) return { ok: false, error: API_ERROR.notSubmitted };

  const isCurrent = onboarding.documents.some(({ file }) => file?.id === fileId);
  const isRemoved = isCurrent && (await documentRepository.removeUnsent(advisorId, fileId));
  return isRemoved ? readNewState(advisorId) : { ok: false, error: API_ERROR.fileNotRemovable };
}

/** Sends the current file of a document for validation. Only that file is validated: a check of an earlier file that still runs changes nothing. */
export async function sendForValidation(
  advisorId: string,
  documentKey: string,
): Promise<ChangeResult<SendError>> {
  const onboarding = await getOnboarding(advisorId);
  const document = onboarding?.documents.find(({ key }) => key === documentKey);
  if (!onboarding || !document) return { ok: false, error: API_ERROR.notFound };
  if (!onboarding.submittedAt) return { ok: false, error: API_ERROR.notSubmitted };
  if (!document.file) return { ok: false, error: API_ERROR.nothingToSend };

  const [current, ...earlier] = document.history;
  const toCheck = await documentRepository.startCheck({
    advisorId,
    documentId: current.id,
    earlierIds: earlier.map(({ id }) => id),
  });
  if (!toCheck) return { ok: false, error: API_ERROR.nothingToSend };
  startChecks([toCheck]);
  return readNewState(advisorId);
}

/** Starts the check of a document again, when it takes too long. */
export async function checkAgain(
  advisorId: string,
  documentId: string,
): Promise<ChangeResult<CheckAgainError>> {
  const saved = await documentRepository.list(advisorId);
  if (!saved.some(({ id }) => id === documentId)) return { ok: false, error: API_ERROR.notFound };

  const startedBefore = getSlowCheckLimit();
  const document = await documentRepository.restartCheck({ advisorId, documentId, startedBefore });
  if (!document) return { ok: false, error: API_ERROR.checkRunning };
  startChecks([document]);
  return readNewState(advisorId);
}

/** Returns one file, or null when it doesn't exist or belongs to another advisor. */
export function readFile(advisorId: string, documentId: string): Promise<DocumentFile | null> {
  return documentRepository.findFile(advisorId, documentId);
}
