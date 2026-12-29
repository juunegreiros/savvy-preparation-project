import "server-only";

import { and, eq, inArray, lte, sql } from "drizzle-orm";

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
  signedName: documents.signedName,
  createdAt: documents.createdAt,
  statusChangedAt: documents.statusChangedAt,
  // The database measures the file, so it never has to be read.
  sizeInBytes: sql<number>`octet_length(${documents.file})`.mapWith(Number),
};

export type DocumentRecord = Pick<
  typeof documents.$inferSelect,
  Exclude<keyof typeof LIST_COLUMNS, "sizeInBytes">
> & { sizeInBytes: number };

export type NewDocument = Pick<
  typeof documents.$inferInsert,
  "advisorId" | "type" | "status" | "file" | "fileName" | "signedName"
>;

/** What a check needs to know about a document. */
export type DocumentToCheck = Pick<DocumentRecord, "id" | "fileName">;

type SendInput = {
  advisorId: string;
  documentId: string;
  /** The other files of the same document. */
  earlierIds: string[];
};

type RestartInput = {
  advisorId: string;
  documentId: string;
  /** Only a check that started at this moment or before it starts again. */
  startedBefore: Date;
};

export type DocumentFile = Pick<typeof documents.$inferSelect, "file" | "fileName">;

/** Reads and writes documents. It knows no business rule. */
export type DocumentRepository = {
  /** Every document of an advisor, also the older ones. */
  list: (advisorId: string) => Promise<DocumentRecord[]>;
  /** Saves a document, and returns its id. */
  add: (document: NewDocument) => Promise<string>;
  /** The file of a document of this advisor, or null. */
  findFile: (advisorId: string, documentId: string) => Promise<DocumentFile | null>;
  /** Deletes a file that was not sent for validation. Returns false when there is none: it can be sent a moment before. */
  removeUnsent: (advisorId: string, documentId: string) => Promise<boolean>;
  /** Marks a file as Checking, and stops the check of the earlier files, or changes nothing. Returns the file to check. With two calls at the same time, the second one gets null. */
  startCheck: (input: SendInput) => Promise<DocumentToCheck | null>;
  /** Saves the answer of a check. It changes nothing when the document is no longer Checking. */
  finishCheck: (documentId: string, issueCode: FileIssueCode | null) => Promise<void>;
  /** Marks a check as started now, and returns its document. With two calls at the same time, the second one gets null. */
  restartCheck: (input: RestartInput) => Promise<DocumentToCheck | null>;
};

/** The documents in the database. */
export const documentRepository: DocumentRepository = {
  list: (advisorId) =>
    getDatabase().select(LIST_COLUMNS).from(documents).where(eq(documents.advisorId, advisorId)),

  async add(document) {
    const [{ id }] = await getDatabase()
      .insert(documents)
      .values(document)
      .returning({ id: documents.id });
    return id;
  },

  async findFile(advisorId, documentId) {
    const [row] = await getDatabase()
      .select({ file: documents.file, fileName: documents.fileName })
      .from(documents)
      .where(and(eq(documents.id, documentId), eq(documents.advisorId, advisorId)));
    return row ?? null;
  },

  async removeUnsent(advisorId, documentId) {
    const removed = await getDatabase()
      .delete(documents)
      .where(
        and(
          eq(documents.id, documentId),
          eq(documents.advisorId, advisorId),
          eq(documents.status, "uploaded"),
        ),
      )
      .returning({ id: documents.id });
    return removed.length > 0;
  },

  startCheck: ({ advisorId, documentId, earlierIds }) =>
    getDatabase().transaction(async (transaction) => {
      const [row] = await transaction
        .update(documents)
        .set({ status: "checking", statusChangedAt: new Date() })
        .where(
          and(
            eq(documents.id, documentId),
            eq(documents.advisorId, advisorId),
            eq(documents.status, "uploaded"),
          ),
        )
        .returning({ id: documents.id, fileName: documents.fileName });
      if (!row) return null;

      await transaction
        .update(documents)
        .set({ status: "uploaded" })
        .where(
          and(
            inArray(documents.id, earlierIds),
            eq(documents.advisorId, advisorId),
            eq(documents.status, "checking"),
          ),
        );
      return row;
    }),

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

  async restartCheck({ advisorId, documentId, startedBefore }) {
    const [row] = await getDatabase()
      .update(documents)
      .set({ statusChangedAt: new Date() })
      .where(
        and(
          eq(documents.id, documentId),
          eq(documents.advisorId, advisorId),
          eq(documents.status, "checking"),
          lte(documents.statusChangedAt, startedBefore),
        ),
      )
      .returning({ id: documents.id, fileName: documents.fileName });
    return row ?? null;
  },
};
