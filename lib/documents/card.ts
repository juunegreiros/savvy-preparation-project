import { SLOW_CHECK, VALIDATING } from "@/lib/verification/constants";
import { ISSUES } from "@/lib/verification/issues";

import { REMOVE_REFUSALS, UPLOAD, type SavedDocumentStatus } from "./constants";
import type { DocumentLine } from "./table";
import { findFileProblem, getSizeProblem } from "./upload";

export type MessageTone = "info" | "warning" | "error";

export type CardMessage = { tone: MessageTone; title: string; text?: string };

/** Returns the message at the top of a document, or null when there is nothing to say. */
export function getCardMessage({ document, status }: DocumentLine): CardMessage | null {
  if (status === "uploading") return null;
  if (status === "upload_failed") {
    return { tone: "error", title: UPLOAD.failedTitle, text: UPLOAD.failedFix };
  }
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
  if (status === "uploaded") {
    return { tone: "info", title: UPLOAD.uploadedTitle, text: UPLOAD.uploadedFix };
  }
  return null;
}

/** Returns the message about a file that breaks a rule, or null. Nothing is sent to find it. */
export async function getFileMessage(file: File): Promise<CardMessage | null> {
  const problem = await findFileProblem(file);
  if (!problem) return null;
  return problem === getSizeProblem(file)
    ? { tone: "error", title: problem }
    : { tone: "error", title: UPLOAD.getWrongTypeTitle(file.name), text: UPLOAD.wrongTypeFix };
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
