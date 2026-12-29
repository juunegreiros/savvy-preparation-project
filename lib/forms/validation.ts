import { z } from "zod";

import { MAX_NAME_LENGTH } from "./constants";

/** The body of a signature. Without the agreement, there is no signature. */
export const signatureSchema = z.object({
  name: z.string().max(MAX_NAME_LENGTH),
  agreed: z.literal(true),
  /** The version of the form that the advisor read. */
  version: z.string(),
});

export type SignatureInput = z.infer<typeof signatureSchema>;
