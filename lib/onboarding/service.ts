import "server-only";

import { API_ERROR } from "@/lib/api/constants";
import { documentRepository } from "@/lib/documents/repository";
import { getDocumentStates } from "@/lib/documents/rules";

import { getFormsToSignAgain } from "@/lib/forms/fields";

import { EmailUsedError, onboardingRepository, type OnboardingRecord } from "./repository";
import { getMissing } from "./missing";
import { getCompleteSteps } from "./rules";
import type { OnboardingDetails, OnboardingState } from "./types";
import type { CreateOnboardingInput, UpdateOnboardingInput } from "./validation";

type SaveError =
  typeof API_ERROR.emailUsed | typeof API_ERROR.notFound | typeof API_ERROR.alreadySubmitted;

/** The answer of a save: the new state, or why it was refused. */
export type SaveResult =
  { ok: true; advisorId: string; state: OnboardingState } | { ok: false; error: SaveError };

const EMPTY_DETAILS = {
  legalName: null,
  dateOfBirth: null,
  street: null,
  city: null,
  state: null,
  zipCode: null,
  crdNumber: null,
  hasOutsideActivities: null,
  outsideActivities: null,
  isMoving: null,
  previousFirm: null,
  lastDay: null,
  custodian: null,
} satisfies Omit<OnboardingDetails, "email">;

async function readState(record: OnboardingRecord): Promise<OnboardingState> {
  const documents = getDocumentStates(
    record.details,
    await documentRepository.list(record.advisorId),
  );
  const missing = getMissing(record.details, documents);
  return {
    details: record.details,
    currentStep: record.currentStep,
    completeSteps: getCompleteSteps(missing),
    missing,
    documents,
    savedAt: record.savedAt.toISOString(),
    submittedAt: record.submittedAt?.toISOString() ?? null,
  };
}

async function save(write: () => Promise<OnboardingRecord>): Promise<SaveResult> {
  try {
    const record = await write();
    return { ok: true, advisorId: record.advisorId, state: await readState(record) };
  } catch (error) {
    if (error instanceof EmailUsedError) return { ok: false, error: API_ERROR.emailUsed };
    throw error;
  }
}

/** Returns the onboarding of an advisor, or null when there is none. */
export async function getOnboarding(advisorId: string): Promise<OnboardingState | null> {
  const record = await onboardingRepository.find(advisorId);
  return record && readState(record);
}

/** The first save: creates the advisor and their onboarding. */
export function createOnboarding({ step, details }: CreateOnboardingInput): Promise<SaveResult> {
  return save(() =>
    onboardingRepository.create({
      currentStep: step,
      details: { ...EMPTY_DETAILS, ...details },
    }),
  );
}

/** Removes the details that belong to an answer the advisor changed. */
function removeUnusedDetails(details: OnboardingDetails): OnboardingDetails {
  const { hasOutsideActivities, isMoving } = details;
  return {
    ...details,
    ...(!hasOutsideActivities && { outsideActivities: null }),
    ...(!isMoving && { previousFirm: null, lastDay: null, custodian: null }),
  };
}

/** Every later save. The details that are not in it stay as they are. */
export async function updateOnboarding(
  advisorId: string,
  { step, details }: UpdateOnboardingInput,
): Promise<SaveResult> {
  const saved = await onboardingRepository.find(advisorId);
  if (!saved) return { ok: false, error: API_ERROR.notFound };
  if (saved.submittedAt) return { ok: false, error: API_ERROR.alreadySubmitted };

  const newDetails = removeUnusedDetails({ ...saved.details, ...details });
  return save(() =>
    onboardingRepository.update(advisorId, {
      currentStep: step,
      details: newDetails,
      formsToSignAgain: getFormsToSignAgain(saved.details, newDetails),
    }),
  );
}
