import { DOCUMENTS } from "@/lib/documents/constants";
import type { DocumentState, SentFile } from "@/lib/documents/types";

/** A file that was sent, with its own id. */
export function createSentFile(change: Partial<SentFile> = {}): SentFile {
  return {
    id: crypto.randomUUID(),
    fileName: "id.pdf",
    createdAt: "2026-12-28T21:10:00.000Z",
    signedName: null,
    sizeInBytes: 1_200_000,
    status: "uploaded",
    issueCode: null,
    ...change,
  };
}

/** A document with one file in this status, as the server answers it. */
export function createDocument(change: Partial<DocumentState> = {}): DocumentState {
  const { type = "photo_id", status = "uploaded", issueCode = null } = change;
  const file = createSentFile({ issueCode, ...(status !== "needed" && { status }) });
  const isNeeded = status === "needed";
  return {
    key: type,
    name: DOCUMENTS[type].name,
    type,
    isRequired: true,
    status,
    file: isNeeded ? null : file,
    issueCode,
    missingStep: null,
    statusChangedAt: isNeeded ? null : file.createdAt,
    canCheckAgain: false,
    history: isNeeded ? [] : [file],
    ...change,
  };
}
