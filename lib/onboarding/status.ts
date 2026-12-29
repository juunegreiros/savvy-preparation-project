import type { DocumentState } from "@/lib/documents/types";

import type { OnboardingStatus } from "./constants";
import type { LastUpdate } from "./types";

type ProblemInput = Pick<DocumentState, "status">;

/** Says if the advisor has to do something about this document after the submit: upload it, send it or fix it. */
export function needsAction({ status }: ProblemInput): boolean {
  return status === "needs_fix" || status === "needed" || status === "uploaded";
}

/** Returns the status of the whole onboarding. One document to fix wins over any other that is still being checked. */
export function getOnboardingStatus(
  submittedAt: Date | null,
  documents: ProblemInput[],
): OnboardingStatus {
  if (!submittedAt) return "draft";
  if (documents.some(needsAction)) return "action_needed";
  const areAllDone = documents.every(({ status }) => status === "verified" || status === "signed");
  return areAllDone ? "complete" : "in_review";
}

/** Returns the last thing that happened after the submit, or null in a draft. */
export function getLastUpdate(
  submittedAt: Date | null,
  documents: DocumentState[],
): LastUpdate | null {
  if (!submittedAt) return null;
  return documents.reduce<LastUpdate>(
    (last, { type, status, statusChangedAt }) =>
      statusChangedAt && statusChangedAt > last.at
        ? { at: statusChangedAt, document: { type, status } }
        : last,
    { at: submittedAt.toISOString(), document: null },
  );
}
