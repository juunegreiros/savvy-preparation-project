import type { DocumentRecord, DocumentRepository, NewDocument } from "@/lib/documents/repository";

type SavedDocument = NewDocument & DocumentRecord;

/** The saved documents of a test, oldest first. */
export const savedDocuments: SavedDocument[] = [];

/** The same promises as the real repository, with no database. */
export const documentRepository: DocumentRepository = {
  list: async (advisorId) => savedDocuments.filter((document) => document.advisorId === advisorId),

  add: async (document) => {
    // Each one is newer than the one before, also in the same millisecond.
    const createdAt = new Date(Date.now() + savedDocuments.length);
    const id = crypto.randomUUID();
    savedDocuments.push({
      signedName: null,
      ...document,
      id,
      issueCode: null,
      sizeInBytes: document.file.length,
      createdAt,
      statusChangedAt: createdAt,
    });
    return id;
  },

  findFile: async (advisorId, documentId) =>
    savedDocuments.find(({ id, advisorId: owner }) => id === documentId && owner === advisorId) ??
    null,

  removeUnsent: async (advisorId, documentId) => {
    const index = savedDocuments.findIndex(
      ({ id, advisorId: owner, status }) =>
        id === documentId && owner === advisorId && status === "uploaded",
    );
    if (index >= 0) savedDocuments.splice(index, 1);
    return index >= 0;
  },

  startCheck: async ({ advisorId, documentId, earlierIds }) => {
    const document = savedDocuments.find(({ id }) => id === documentId);
    if (document?.advisorId !== advisorId || document.status !== "uploaded") return null;
    Object.assign(document, { status: "checking", statusChangedAt: new Date() });
    for (const earlier of savedDocuments) {
      if (earlierIds.includes(earlier.id) && earlier.status === "checking") {
        earlier.status = "uploaded";
      }
    }
    return document;
  },

  finishCheck: async (documentId, issueCode) => {
    const document = savedDocuments.find(({ id }) => id === documentId);
    if (document?.status !== "checking") return;
    Object.assign(document, { status: issueCode ? "needs_fix" : "verified", issueCode });
  },

  restartCheck: async ({ advisorId, documentId, startedBefore }) => {
    const document = savedDocuments.find(({ id }) => id === documentId);
    const canRestart =
      document?.advisorId === advisorId &&
      document.status === "checking" &&
      document.statusChangedAt <= startedBefore;
    if (!canRestart) return null;
    document.statusChangedAt = new Date();
    return document;
  },
};
