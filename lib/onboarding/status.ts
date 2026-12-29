import { isRequiredDocument } from "@/lib/documents/rules";
import type { DocumentState } from "@/lib/documents/types";

import type { OnboardingStatus } from "./constants";
import type { LastUpdate } from "./types";

type StatusInput = Pick<DocumentState, "status" | "isRequired">;

/** Says if the advisor has to do something about this document after the submit: upload it, send it or fix it. */
export function needsAction({ status }: Pick<DocumentState, "status">): boolean {
  return status === "needs_fix" || status === "needed" || status === "uploaded";
}

/** Returns the status of the whole onboarding. One document to fix wins over any other that is still being checked. A document that the advisor added changes nothing. */
export function getOnboardingStatus(
  submittedAt: Date | null,
  documents: StatusInput[],
): OnboardingStatus {
  if (!submittedAt) return "draft";
  const required = documents.filter(({ isRequired }) => isRequired);
  if (required.some(needsAction)) return "action_needed";
  const areAllDone = required.every(({ status }) => status === "verified" || status === "signed");
  return areAllDone ? "complete" : "in_review";
}

/** Returns the last thing that happened to the onboarding after the submit, or null in a draft. */
export function getLastUpdate(
  submittedAt: Date | null,
  documents: DocumentState[],
): LastUpdate | null {
  if (!submittedAt) return null;
  return documents.filter(isRequiredDocument).reduce<LastUpdate>(
    (last, { type, status, statusChangedAt }) =>
      statusChangedAt && statusChangedAt > last.at
        ? { at: statusChangedAt, document: { type, status } }
        : last,
    { at: submittedAt.toISOString(), document: null },
  );
}
