import { z } from "zod";

import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from "./constants";

/** A document the advisor needs, as the API answers it and the browser shows it. */
export const documentStateSchema = z.object({
  type: z.enum(DOCUMENT_TYPES),
  status: z.enum(DOCUMENT_STATUSES),
  /** The current file. Empty when the document is needed. */
  file: z.object({ id: z.uuid(), fileName: z.string() }).nullable(),
});

export type DocumentState = z.infer<typeof documentStateSchema>;
