import "server-only";

import { and, eq } from "drizzle-orm";

import { getDatabase } from "@/lib/db/client";
import { documents } from "@/lib/db/schema";

import type { FileIssueCode } from "./constants";

/** What a list says about a saved document. It never has the file, which can be 4 MB. */
export const LIST_COLUMNS = {
  id: documents.id,
  type: documents.type,
  status: documents.status,
  fileName: documents.fileName,
  issueCode: documents.issueCode,
  createdAt: documents.createdAt,
  statusChangedAt: documents.statusChangedAt,
};

export type DocumentRecord = Pick<typeof documents.$inferSelect, keyof typeof LIST_COLUMNS>;

export type NewDocument = Pick<
  typeof documents.$inferInsert,
  "advisorId" | "type" | "status" | "file" | "fileName" | "signedName"
>;

export type DocumentFile = Pick<typeof documents.$inferSelect, "file" | "fileName">;

/** Reads and writes documents. It knows no business rule. */
export type DocumentRepository = {
  /** Every document of an advisor, also the older ones. */
  list: (advisorId: string) => Promise<DocumentRecord[]>;
  add: (document: NewDocument) => Promise<void>;
  /** The file of a document of this advisor, or null. */
  findFile: (advisorId: string, documentId: string) => Promise<DocumentFile | null>;
  /** Saves the answer of a check. It changes nothing when the document is no longer Checking. */
  finishCheck: (documentId: string, issueCode: FileIssueCode | null) => Promise<void>;
};

/** The documents in the database. */
export const documentRepository: DocumentRepository = {
  list: (advisorId) =>
    getDatabase().select(LIST_COLUMNS).from(documents).where(eq(documents.advisorId, advisorId)),

  async add(document) {
    await getDatabase().insert(documents).values(document);
  },

  async findFile(advisorId, documentId) {
    const [row] = await getDatabase()
      .select({ file: documents.file, fileName: documents.fileName })
      .from(documents)
      .where(and(eq(documents.id, documentId), eq(documents.advisorId, advisorId)));
    return row ?? null;
  },

  async finishCheck(documentId, issueCode) {
    await getDatabase()
      .update(documents)
      .set({
        status: issueCode ? "needs_fix" : "verified",
        issueCode,
        statusChangedAt: new Date(),
      })
      .where(and(eq(documents.id, documentId), eq(documents.status, "checking")));
  },
};
