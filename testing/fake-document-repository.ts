import type { DocumentRecord, DocumentRepository } from "@/lib/documents/repository";

/** The saved documents of a test. */
export const savedDocuments: DocumentRecord[] = [];

/** The same promises as the real repository, with no database. */
export const documentRepository: DocumentRepository = {
  list: async () => savedDocuments,
};
