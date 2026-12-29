import type { DocumentType } from "./constants";
import type { DocumentRecord } from "./repository";
import type { SentFile } from "./types";

/** Returns every file that was sent for a document, newest first, with what happened to it. */
export function getHistory(records: DocumentRecord[], type: DocumentType): SentFile[] {
  return records
    .filter((record) => record.type === type)
    .toSorted((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
    .map(({ id, fileName, status, issueCode, signedName, sizeInBytes, createdAt }) => ({
      id,
      fileName,
      status,
      issueCode,
      signedName,
      sizeInBytes,
      createdAt: createdAt.toISOString(),
    }));
}
