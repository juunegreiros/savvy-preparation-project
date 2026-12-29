import { formatEvent } from "@/lib/time";
import { ISSUES } from "@/lib/verification/issues";

import { DOCUMENT_EVENTS, DOCUMENT_HISTORY, type DocumentType } from "./constants";
import type { DocumentRecord } from "./repository";
import type { SentFile } from "./types";

/** Returns every file that was sent for a document, newest first, with what happened to it. */
export function getHistory(records: DocumentRecord[], type: DocumentType): SentFile[] {
  return records
    .filter((record) => record.type === type)
    .toSorted((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
    .map(({ id, fileName, status, issueCode, signedName, createdAt }) => ({
      id,
      fileName,
      status,
      issueCode,
      signedName,
      createdAt: createdAt.toISOString(),
    }));
}

/** Writes when a file was uploaded or signed, and why it was not accepted. Only the browser knows the time zone of the person. */
export function getHistoryText({ status, issueCode, createdAt }: SentFile): string {
  const event = status === "signed" ? DOCUMENT_EVENTS.signed : DOCUMENT_EVENTS.uploaded;
  const sent = `${formatEvent(event, new Date(createdAt))}.`;
  if (!issueCode) return sent;
  const { message } = ISSUES[issueCode];
  return status === "needs_fix"
    ? `${sent} ${DOCUMENT_HISTORY.rejected}: ${message}`
    : `${sent} ${message}`;
}
