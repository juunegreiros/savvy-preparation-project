import "server-only";

import { API_ERROR } from "@/lib/api/constants";
import { onboardingRepository } from "@/lib/onboarding/repository";
import { getOnboarding } from "@/lib/onboarding/service";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DEMO_FAILURE_NAME, type DocumentType } from "./constants";
import { documentRepository, type DocumentFile } from "./repository";
import { getNeededDocuments } from "./rules";

type SaveFileError =
  | typeof API_ERROR.notFound
  | typeof API_ERROR.alreadySubmitted
  | typeof API_ERROR.documentNotNeeded;

/** The answer of an upload: the new state of the onboarding, or why it was refused. */
export type SaveFileResult =
  { ok: true; state: OnboardingState } | { ok: false; error: SaveFileError };

type UploadInput = {
  advisorId: string;
  type: DocumentType;
  file: File;
};

/** Saves an uploaded file as the current one of its type. The files before it stay. */
export async function saveFile({ advisorId, type, file }: UploadInput): Promise<SaveFileResult> {
  const onboarding = await onboardingRepository.find(advisorId);
  if (!onboarding) return { ok: false, error: API_ERROR.notFound };
  if (onboarding.submittedAt) return { ok: false, error: API_ERROR.alreadySubmitted };
  if (!getNeededDocuments(onboarding.details).includes(type)) {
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
  const state = await getOnboarding(advisorId);
  return state ? { ok: true, state } : { ok: false, error: API_ERROR.notFound };
}

/** Returns one file, or null when it doesn't exist or belongs to another advisor. */
export function readFile(advisorId: string, documentId: string): Promise<DocumentFile | null> {
  return documentRepository.findFile(advisorId, documentId);
}
