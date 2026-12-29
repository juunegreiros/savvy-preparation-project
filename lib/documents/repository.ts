import "server-only";

import { eq } from "drizzle-orm";

import { getDatabase } from "@/lib/db/client";
import { documents } from "@/lib/db/schema";

/** What a list says about a saved document. It never has the file, which can be 4 MB. */
const LIST_COLUMNS = {
  id: documents.id,
  type: documents.type,
  status: documents.status,
  createdAt: documents.createdAt,
};

export type DocumentRecord = Pick<typeof documents.$inferSelect, keyof typeof LIST_COLUMNS>;

/** Reads and writes documents. It knows no business rule. */
export type DocumentRepository = {
  /** Every document of an advisor, also the older ones. */
  list: (advisorId: string) => Promise<DocumentRecord[]>;
};

/** The documents in the database. */
export const documentRepository: DocumentRepository = {
  list: (advisorId) =>
    getDatabase().select(LIST_COLUMNS).from(documents).where(eq(documents.advisorId, advisorId)),
};
