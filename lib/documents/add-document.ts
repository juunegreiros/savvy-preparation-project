import { z } from "zod";

import { ADD_DOCUMENT_MESSAGES, MAX_NAME_LENGTH, UPLOAD_TYPES } from "./constants";

/** Made in the browser, so the line of the table keeps its key after the save, and a second try never adds a second document. */
const id = z.uuid().default(() => crypto.randomUUID());

const name = z
  .string(ADD_DOCUMENT_MESSAGES.name)
  .trim()
  .min(1, ADD_DOCUMENT_MESSAGES.name)
  .max(MAX_NAME_LENGTH, ADD_DOCUMENT_MESSAGES.longName);

/** The rules of a document that the advisor adds. The form and the server use the same ones. Only "Another document" has a name of its own. */
export const newDocumentSchema = z.discriminatedUnion(
  "type",
  [
    z.object({ id, type: z.literal("other"), name }),
    z.object({ id, type: z.enum(UPLOAD_TYPES), name: z.null().catch(null) }),
  ],
  ADD_DOCUMENT_MESSAGES.type,
);

export type NewDocument = z.infer<typeof newDocumentSchema>;
