import type { DocumentRecord, DocumentRepository, NewDocument } from "@/lib/documents/repository";

type SavedDocument = NewDocument & 
  Pick<DocumentRecord, "id" | "issueCode" | "createdAt" | "statusChangedAt">;

/** The saved documents of a test, oldest first. */
export const savedDocuments: SavedDocument[] = [];

/** The same promises as the real repository, with no database. */
export const documentRepository: DocumentRepository = {
  list: async (advisorId) => savedDocuments.filter((document) => document.advisorId === advisorId),

  add: async (document) => {
    // Each one is newer than the one before, also in the same millisecond.
    const createdAt = new Date(Date.now() + savedDocuments.length);
    savedDocuments.push({
      ...document,
      id: crypto.randomUUID(),
      issueCode: null,
      createdAt,
      statusChangedAt: createdAt,
    });
  },

  findFile: async (advisorId, documentId) =>
    savedDocuments.find(({ id, advisorId: owner }) => id === documentId && owner === advisorId) ??
    null,

  finishCheck: async (documentId, issueCode) => {
    const document = savedDocuments.find(({ id }) => id === documentId);
    if (document?.status !== "checking") return;
    Object.assign(document, { status: issueCode ? "needs_fix" : "verified", issueCode });
  },
};
