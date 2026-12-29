import "server-only";

import { API_ERROR } from "@/lib/api/constants";

import { EmailUsedError, onboardingRepository, type OnboardingRecord } from "./repository";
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

function toState(record: OnboardingRecord): OnboardingState {
  return {
    details: record.details,
    currentStep: record.currentStep,
    completeSteps: getCompleteSteps(record.details),
    savedAt: record.savedAt.toISOString(),
    submittedAt: record.submittedAt?.toISOString() ?? null,
  };
}

async function save(write: () => Promise<OnboardingRecord>): Promise<SaveResult> {
  try {
    const record = await write();
    return { ok: true, advisorId: record.advisorId, state: toState(record) };
  } catch (error) {
    if (error instanceof EmailUsedError) return { ok: false, error: API_ERROR.emailUsed };
    throw error;
  }
}

/** Returns the onboarding of an advisor, or null when there is none. */
export async function getOnboarding(advisorId: string): Promise<OnboardingState | null> {
  const record = await onboardingRepository.find(advisorId);
  return record && toState(record);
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

  return save(() =>
    onboardingRepository.update(advisorId, {
      currentStep: step,
      details: removeUnusedDetails({ ...saved.details, ...details }),
    }),
  );
}
