import type { DocumentState } from "@/lib/documents/types";

import { getMissing } from "./missing";
import { STEP_IDS, type StepId } from "./steps";
import type { MissingItem, OnboardingState } from "./types";

/** Returns the steps with nothing missing. Review has nothing to fill in, so it is never one of them. */
export function getCompleteSteps(missing: MissingItem[]): StepId[] {
  return STEP_IDS.filter((id) => id !== "review" && !missing.some(({ step }) => step === id));
}

/** Returns the state with a new version of one document. Everything else stays, except what is missing and the complete steps, which depend on it. */
export function replaceDocument(state: OnboardingState, saved: DocumentState): OnboardingState {
  const documents = state.documents.map((document) =>
    document.type === saved.type ? saved : document,
  );
  const missing = getMissing(state.details, documents);
  return { ...state, documents, missing, completeSteps: getCompleteSteps(missing) };
}
