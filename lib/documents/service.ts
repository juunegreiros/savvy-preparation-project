import "server-only";

import { API_ERROR } from "@/lib/api/constants";
import { isForm } from "@/lib/forms/fields";
import { getOnboarding } from "@/lib/onboarding/service";
import type { OnboardingState } from "@/lib/onboarding/types";
import { getSlowCheckLimit } from "@/lib/verification/rules";
import { startChecks } from "@/lib/verification/service";

import type { NewDocument } from "./add-document";
import { DEMO_FAILURE_NAME, UPLOAD_TYPES } from "./constants";
import { getHistory } from "./history";
import { documentRepository, type DocumentFile } from "./repository";
import { getDeleteRefusal } from "./rules";

type SaveFileError = typeof API_ERROR.notFound | typeof API_ERROR.documentNotNeeded;

type AddDocumentError = SaveFileError | typeof API_ERROR.notSubmitted;

type RemoveFileError =
  | typeof API_ERROR.notFound
  | typeof API_ERROR.notSubmitted
  | typeof API_ERROR.fileNotRemovable;

type SendError =
  | typeof API_ERROR.notFound
  | typeof API_ERROR.notSubmitted
  | typeof API_ERROR.nothingToSend;

type DeleteError =
  | typeof API_ERROR.notFound
  | typeof API_ERROR.notSubmitted
  | typeof API_ERROR.documentNotDeletable;

type CheckAgainError = typeof API_ERROR.notFound | typeof API_ERROR.checkRunning;

/** The new state of the onboarding, or why the change was refused. */
type ChangeResult<Refusal> =
  { ok: true; state: OnboardingState } | { ok: false; error: Refusal | typeof API_ERROR.notFound };

type UploadInput = {
  advisorId: string;
  documentKey: string;
  file: File;
};

function isUploadType(key: string): boolean {
  return UPLOAD_TYPES.some((type) => type === key);
}

async function readNewState(advisorId: string): Promise<ChangeResult<never>> {
  const state = await getOnboarding(advisorId);
  return state ? { ok: true, state } : { ok: false, error: API_ERROR.notFound };
}

/** Reads an uploaded file, as a file that was not sent for validation. */
async function readNewFile(file: File) {
  if (file.name.toLowerCase().includes(DEMO_FAILURE_NAME)) {
    throw new Error(`Demo: a file name with "${DEMO_FAILURE_NAME}" makes the upload fail.`);
  }
  const content = Buffer.from(await file.arrayBuffer());
  return { status: "uploaded", file: content, fileName: file.name } as const;
}

/** Saves an uploaded file as the current one of its document. The files before it stay. Nothing is validated until the advisor sends it. */
export async function saveFile({
  advisorId,
  documentKey,
  file,
}: UploadInput): Promise<ChangeResult<SaveFileError>> {
  const onboarding = await getOnboarding(advisorId);
  if (!onboarding) return { ok: false, error: API_ERROR.notFound };
  const document = onboarding.documents.find(({ key }) => key === documentKey);
  if (!document || isForm(document.type)) {
    const error = isUploadType(documentKey) ? API_ERROR.documentNotNeeded : API_ERROR.notFound;
    return { ok: false, error };
  }
  await documentRepository.add({
    advisorId,
    type: document.type,
    addedDocumentId: document.isRequired ? null : document.key,
    ...(await readNewFile(file)),
  });
  return readNewState(advisorId);
}

type AddDocumentInput = {
  advisorId: string;
  newDocument: NewDocument;
  file: File;
};

/** Adds a document with its first file. A type that the advisor already has takes the file in its own document. "Another document" is always a new one. */
export async function addDocument({
  advisorId,
  newDocument: { id, type, name },
  file,
}: AddDocumentInput): Promise<ChangeResult<AddDocumentError>> {
  const onboarding = await getOnboarding(advisorId);
  if (!onboarding) return { ok: false, error: API_ERROR.notFound };
  if (!onboarding.submittedAt) return { ok: false, error: API_ERROR.notSubmitted };
  // The browser sends again when the answer was lost on the way. The first time was saved.
  if (onboarding.documents.some(({ key }) => key === id)) return readNewState(advisorId);

  const required = onboarding.documents.find(
    (document) => document.isRequired && document.type === type,
  );
  if (required) return saveFile({ advisorId, documentKey: required.key, file });

  await documentRepository.addWithFile({
    document: { id, advisorId, type, name },
    file: await readNewFile(file),
    findExisting: (added) =>
      type === "other" ? undefined : added.find((document) => document.type === type),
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

/** Deletes a document that the advisor added, with every file that was sent for it. */
export async function deleteDocument(
  advisorId: string,
  documentKey: string,
): Promise<ChangeResult<DeleteError>> {
  const onboarding = await getOnboarding(advisorId);
  const document = onboarding?.documents.find(({ key }) => key === documentKey);
  if (!onboarding || !document) return { ok: false, error: API_ERROR.notFound };
  if (!onboarding.submittedAt) return { ok: false, error: API_ERROR.notSubmitted };

  const { type, isRequired } = document;
  const isDeleted =
    !isRequired &&
    (await documentRepository.removeAdded({
      advisorId,
      addedDocumentId: documentKey,
      canRemove: (files) =>
        getDeleteRefusal({ isRequired, history: getHistory(files, type) }) === null,
    }));
  return isDeleted ? readNewState(advisorId) : { ok: false, error: API_ERROR.documentNotDeletable };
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
