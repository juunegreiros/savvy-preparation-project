import "server-only";

import { API_ERROR } from "@/lib/api/constants";
import { documentRepository } from "@/lib/documents/repository";
import { getDocumentStates } from "@/lib/documents/rules";
import { getFormsToSignAgain } from "@/lib/forms/fields";
import { startChecks } from "@/lib/verification/service";

import { CORRECTABLE_DETAILS } from "./constants";
import { getMissing } from "./missing";
import {
  AlreadySubmittedError,
  EmailUsedError,
  onboardingRepository,
  type OnboardingRecord,
} from "./repository";
import { getCompleteSteps } from "./rules";
import { getLastUpdate, getOnboardingStatus } from "./status";
import type { MissingItem, OnboardingDetails, OnboardingState } from "./types";
import type { CreateOnboardingInput, UpdateOnboardingInput } from "./validation";

type SaveError =
  typeof API_ERROR.emailUsed | typeof API_ERROR.notFound | typeof API_ERROR.alreadySubmitted;

/** Something required is empty. */
type IncompleteRefusal = {
  ok: false;
  error: typeof API_ERROR.incomplete;
  missing: MissingItem[];
};

/** The answer of a save: the new state, or why it was refused. */
export type SaveResult =
  | { ok: true; advisorId: string; state: OnboardingState }
  | { ok: false; error: SaveError }
  | IncompleteRefusal;

/** The answer of a submit: the new state, or why it was refused. */
export type SubmitResult =
  | { ok: true; state: OnboardingState }
  | { ok: false; error: typeof API_ERROR.notFound }
  | IncompleteRefusal;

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

function isCorrectable(name: string): boolean {
  return CORRECTABLE_DETAILS.some((correctable) => correctable === name);
}

async function readState(record: OnboardingRecord): Promise<OnboardingState> {
  const [saved, added] = await Promise.all([
    documentRepository.list(record.advisorId),
    documentRepository.listAdded(record.advisorId),
  ]);
  const documents = getDocumentStates(record.details, saved, added);
  const missing = getMissing(record.details, documents);
  return {
    details: record.details,
    currentStep: record.currentStep,
    completeSteps: getCompleteSteps(missing),
    missing,
    documents,
    savedAt: record.savedAt.toISOString(),
    submittedAt: record.submittedAt?.toISOString() ?? null,
    status: getOnboardingStatus(record.submittedAt, documents),
    lastUpdate: getLastUpdate(record.submittedAt, documents),
  };
}

async function save(write: () => Promise<OnboardingRecord>): Promise<SaveResult> {
  try {
    const record = await write();
    return { ok: true, advisorId: record.advisorId, state: await readState(record) };
  } catch (error) {
    if (error instanceof EmailUsedError) return { ok: false, error: API_ERROR.emailUsed };
    if (error instanceof AlreadySubmittedError) {
      return { ok: false, error: API_ERROR.alreadySubmitted };
    }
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

/** Corrects a detail after the submit. The forms that show it must be signed again. */
async function correctDetails(
  { advisorId, details: savedDetails }: OnboardingRecord,
  changes: UpdateOnboardingInput["details"],
): Promise<SaveResult> {
  const names = Object.keys(changes);
  const canCorrect = names.length > 0 && names.every(isCorrectable);
  if (!canCorrect) return { ok: false, error: API_ERROR.alreadySubmitted };

  const details = { ...savedDetails, ...changes };
  const missing = getMissing(details, []);
  if (missing.length > 0) return { ok: false, error: API_ERROR.incomplete, missing };

  const formsToSignAgain = getFormsToSignAgain(savedDetails, details);
  return save(() => onboardingRepository.correct(advisorId, { details, formsToSignAgain }));
}

/** Every later save. The details that are not in it stay as they are. After the submit, it only corrects the details that can still change. */
export async function updateOnboarding(
  advisorId: string,
  { step, details }: UpdateOnboardingInput,
): Promise<SaveResult> {
  const saved = await onboardingRepository.find(advisorId);
  if (!saved) return { ok: false, error: API_ERROR.notFound };
  if (saved.submittedAt) return correctDetails(saved, details);

  const newDetails = removeUnusedDetails({ ...saved.details, ...details });
  return save(() =>
    onboardingRepository.update(advisorId, {
      currentStep: step,
      details: newDetails,
      formsToSignAgain: getFormsToSignAgain(saved.details, newDetails),
    }),
  );
}

/** Submits a complete onboarding, and starts the check of each uploaded file. A second submit changes nothing. */
export async function submitOnboarding(advisorId: string): Promise<SubmitResult> {
  const toCheck = await onboardingRepository.submit(advisorId, ({ details }, records) => {
    const documents = getDocumentStates(details, records);
    if (getMissing(details, documents).length > 0) return null;
    return documents.flatMap(({ status, file }) =>
      status === "uploaded" && file ? [file.id] : [],
    );
  });
  startChecks(toCheck);

  const state = await getOnboarding(advisorId);
  if (!state) return { ok: false, error: API_ERROR.notFound };
  if (!state.submittedAt) {
    return { ok: false, error: API_ERROR.incomplete, missing: state.missing };
  }
  return { ok: true, state };
}
