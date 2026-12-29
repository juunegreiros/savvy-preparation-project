import { z } from "zod";

import { STEP_IDS } from "@/lib/onboarding/steps";

import { DOCUMENT_STATUSES, DOCUMENT_TYPES, ISSUE_CODES } from "./constants";

/** A document the advisor needs, as the API answers it and the browser shows it. */
export const documentStateSchema = z.object({
  type: z.enum(DOCUMENT_TYPES),
  status: z.enum(DOCUMENT_STATUSES),
  /** The current file. Empty when the document is needed. */
  file: z
    .object({
      id: z.uuid(),
      fileName: z.string(),
      /** When it was uploaded or signed. */
      createdAt: z.iso.datetime(),
      /** Who signed it. Empty for an uploaded file. */
      signedName: z.string().nullable(),
    })
    .nullable(),
  /** Why the last file or signature is not accepted, or null. */
  issueCode: z.enum(ISSUE_CODES).nullable(),
  /** The first step with an empty detail that this form shows. Until it is filled in, nobody can read or sign the form. */
  missingStep: z.enum(STEP_IDS).nullable(),
  /** When the saved document got its last status, or null when nothing was saved. */
  statusChangedAt: z.iso.datetime().nullable(),
  /** The check takes too long, so the advisor can start it again. */
  canCheckAgain: z.boolean(),
});

export type DocumentState = z.infer<typeof documentStateSchema>;
