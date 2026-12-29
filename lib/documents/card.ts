import { SLOW_CHECK, VALIDATING } from "@/lib/verification/constants";
import { ISSUES } from "@/lib/verification/issues";

import { REMOVE_REFUSALS, type SavedDocumentStatus } from "./constants";
import type { DocumentLine } from "./table";

export type MessageTone = "info" | "warning" | "error";

export type CardMessage = { tone: MessageTone; title: string; text: string };

/** Returns the message at the top of a document, or null when there is nothing to say. */
export function getCardMessage({ document, status }: DocumentLine): CardMessage | null {
  if (document.issueCode) {
    const { message, fix } = ISSUES[document.issueCode];
    return { tone: "warning", title: message, text: fix };
  }
  if (document.canCheckAgain) {
    return { tone: "warning", title: SLOW_CHECK.title, text: SLOW_CHECK.description };
  }
  if (status === "checking") {
    return { tone: "info", title: VALIDATING.title, text: VALIDATING.description };
  }
  return null;
}

/** Why a file with each status can't be removed. Null: it can. */
const REFUSALS: Record<SavedDocumentStatus, string | null> = {
  uploaded: null,
  checking: REMOVE_REFUSALS.validating,
  needs_fix: REMOVE_REFUSALS.rejected,
  verified: REMOVE_REFUSALS.verified,
  signed: REMOVE_REFUSALS.signed,
};

/** Returns why the current file can't be removed, or null when it can. */
export function getRemoveRefusal(fileStatus: SavedDocumentStatus): string | null {
  return REFUSALS[fileStatus];
}
