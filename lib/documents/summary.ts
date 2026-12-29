import { formatEvent } from "@/lib/time";
import { ISSUES } from "@/lib/verification/issues";

import { DOCUMENT_EVENTS, NOTHING_SAVED } from "./constants";
import type { DocumentState } from "./types";

type SummaryInput = Pick<DocumentState, "status" | "file" | "issueCode" | "statusChangedAt">;

/** Returns one line about where a document is: what is wrong with it, or the last thing that happened. Only the browser knows the time zone of the person. */
export function getDocumentSummary(document: SummaryInput): string {
  const { status, file, issueCode, statusChangedAt } = document;
  if (issueCode) return ISSUES[issueCode].message;
  if (!file) return NOTHING_SAVED;
  if (status === "verified" && statusChangedAt) {
    return formatEvent(DOCUMENT_EVENTS.verified, new Date(statusChangedAt));
  }
  const event = status === "signed" ? DOCUMENT_EVENTS.signed : DOCUMENT_EVENTS.uploaded;
  return formatEvent(event, new Date(file.createdAt));
}
