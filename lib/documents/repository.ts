import "server-only";

import { and, eq, inArray, lte, sql } from "drizzle-orm";

import { getDatabase } from "@/lib/db/client";
import { addedDocuments, advisors, documents } from "@/lib/db/schema";

import type { FileIssueCode } from "./constants";

/** What a list says about a saved document. It never has the file, which can be 4 MB. */
export const LIST_COLUMNS = {
  id: documents.id,
  type: documents.type,
  addedDocumentId: documents.addedDocumentId,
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
  "advisorId" | "type" | "addedDocumentId" | "status" | "file" | "fileName" | "signedName"
>;

/** A document that the advisor added. Its files are apart, as for every other document. */
export type AddedDocument = Pick<
  typeof addedDocuments.$inferSelect,
  "id" | "type" | "name" | "createdAt"
>;

const ADDED_COLUMNS = {
  id: addedDocuments.id,
  type: addedDocuments.type,
  name: addedDocuments.name,
  createdAt: addedDocuments.createdAt,
};

/** What a check needs to know about a document. */
export type DocumentToCheck = Pick<DocumentRecord, "id" | "fileName">;

type AddWithFileInput = {
  document: Pick<typeof addedDocuments.$inferInsert, "advisorId" | "type" | "name"> & { id: string };
  file: Omit<NewDocument, "advisorId" | "type" | "addedDocumentId">;
  /** Reads what the advisor already added, and returns the document that takes the file. With none, the new document is saved. */
  findExisting: (added: AddedDocument[]) => AddedDocument | undefined;
};

type RemoveAddedInput = {
  advisorId: string;
  addedDocumentId: string;
  /** Reads the files of the document, and says if they can be deleted. */
  canRemove: (files: DocumentRecord[]) => boolean;
};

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
  /** Every document that an advisor added. */
  listAdded: (advisorId: string) => Promise<AddedDocument[]>;
  /** Saves a document, and returns its id. */
  add: (document: NewDocument) => Promise<string>;
  /** Saves an added document together with its first file, or nothing. Nobody can add another document of this advisor while it runs. */
  addWithFile: (input: AddWithFileInput) => Promise<void>;
  /** The file of a document of this advisor, or null. */
  findFile: (advisorId: string, documentId: string) => Promise<DocumentFile | null>;
  /** Deletes a file that was not sent for validation. Returns false when there is none: it can be sent a moment before. */
  removeUnsent: (advisorId: string, documentId: string) => Promise<boolean>;
  /** Deletes an added document with all its files, or nothing. Nobody can change its files while `canRemove` reads them. Returns false when nothing was deleted. */
  removeAdded: (input: RemoveAddedInput) => Promise<boolean>;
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

  listAdded: (advisorId) =>
    getDatabase()
      .select(ADDED_COLUMNS)
      .from(addedDocuments)
      .where(eq(addedDocuments.advisorId, advisorId)),

  async add(document) {
    const [{ id }] = await getDatabase()
      .insert(documents)
      .values(document)
      .returning({ id: documents.id });
    return id;
  },

  addWithFile: ({ document, file, findExisting }) =>
    getDatabase().transaction(async (transaction) => {
      const { advisorId, type } = document;
      // A second document that is added at the same moment waits until this one ends.
      await transaction
        .select({ id: advisors.id })
        .from(advisors)
        .where(eq(advisors.id, advisorId))
        .for("update");
      const added = await transaction
        .select(ADDED_COLUMNS)
        .from(addedDocuments)
        .where(eq(addedDocuments.advisorId, advisorId));
      const existing = findExisting(added);
      if (!existing) await transaction.insert(addedDocuments).values(document);
      const addedDocumentId = existing?.id ?? document.id;
      await transaction.insert(documents).values({ ...file, advisorId, type, addedDocumentId });
    }),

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

  removeAdded: ({ advisorId, addedDocumentId, canRemove }) =>
    getDatabase().transaction(async (transaction) => {
      const files = await transaction
        .select(LIST_COLUMNS)
        .from(documents)
        .where(
          and(eq(documents.addedDocumentId, addedDocumentId), eq(documents.advisorId, advisorId)),
        )
        // A file that is sent at the same moment waits until this ends.
        .for("update");
      if (!canRemove(files)) return false;

      // The database deletes its files with it.
      const removed = await transaction
        .delete(addedDocuments)
        .where(and(eq(addedDocuments.id, addedDocumentId), eq(addedDocuments.advisorId, advisorId)))
        .returning({ id: addedDocuments.id });
      return removed.length > 0;
    }),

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
