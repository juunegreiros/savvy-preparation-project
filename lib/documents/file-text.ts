import { formatMomentInSentence } from "@/lib/time";
import { ISSUES } from "@/lib/verification/issues";

import { DOCUMENT_DETAILS } from "./constants";
import type { SentFile } from "./types";
import { formatSize } from "./upload";

/** Writes the size of the current file, and when it was sent or who signed it. Only the browser knows the time zone of the person. */
export function getFileText({ sizeInBytes, signedName, createdAt }: SentFile): string {
  const moment = formatMomentInSentence(new Date(createdAt));
  const event = signedName ? `signed by ${signedName} ${moment}` : moment;
  return `${formatSize(sizeInBytes)}, ${event}`;
}

/** Writes the size of an earlier file, when it was sent, and why it is not the current one. Only the browser knows the time zone of the person. */
export function getEarlierFileText(file: SentFile): string {
  const { sizeInBytes, signedName, issueCode, createdAt } = file;
  const event = signedName ? "signed" : "sent";
  const reason = issueCode ? ISSUES[issueCode].message : DOCUMENT_DETAILS.newerFile;
  return `${formatSize(sizeInBytes)}, ${event} ${formatMomentInSentence(new Date(createdAt))}. ${reason}`;
}
