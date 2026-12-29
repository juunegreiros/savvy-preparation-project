import "server-only";

import { API_ERROR } from "@/lib/api/constants";
import { getOnboarding } from "@/lib/onboarding/service";
import { needsAction } from "@/lib/onboarding/status";
import type { OnboardingState } from "@/lib/onboarding/types";
import { getSlowCheckLimit } from "@/lib/verification/rules";
import { startChecks } from "@/lib/verification/service";

import { DEMO_FAILURE_NAME, type DocumentType } from "./constants";
import { documentRepository, type DocumentFile } from "./repository";

type SaveFileError =
  | typeof API_ERROR.notFound
  | typeof API_ERROR.documentNotNeeded
  | typeof API_ERROR.documentNotOpen;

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

/** Saves an uploaded file as the current one of its type. The files before it stay. After the submit, only a document that needs a fix accepts a new file, and its check starts at once. */
export async function saveFile({
  advisorId,
  type,
  file,
}: UploadInput): Promise<ChangeResult<SaveFileError>> {
  const onboarding = await getOnboarding(advisorId);
  if (!onboarding) return { ok: false, error: API_ERROR.notFound };
  const document = onboarding.documents.find((candidate) => candidate.type === type);
  if (!document) return { ok: false, error: API_ERROR.documentNotNeeded };
  const isSubmitted = onboarding.submittedAt !== null;
  if (isSubmitted && !needsAction(document)) {
    return { ok: false, error: API_ERROR.documentNotOpen };
  }
  if (file.name.toLowerCase().includes(DEMO_FAILURE_NAME)) {
    throw new Error(`Demo: a file name with "${DEMO_FAILURE_NAME}" makes the upload fail.`);
  }

  const id = await documentRepository.add({
    advisorId,
    type,
    status: isSubmitted ? "checking" : "uploaded",
    file: Buffer.from(await file.arrayBuffer()),
    fileName: file.name,
  });
  if (isSubmitted) startChecks([{ id, fileName: file.name }]);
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
