import { z } from "zod";

import { STEP_IDS } from "@/lib/onboarding/steps";

import {
  DOCUMENT_STATUSES,
  DOCUMENT_TYPES,
  ISSUE_CODES,
  SAVED_DOCUMENT_STATUSES,
  type RequiredType,
} from "./constants";

const fileSchema = z.object({
  id: z.uuid(),
  fileName: z.string(),
  /** When it was uploaded or signed. */
  createdAt: z.iso.datetime(),
  /** Who signed it. Empty for an uploaded file. */
  signedName: z.string().nullable(),
  sizeInBytes: z.number(),
});

/** One file in the history of a document, with what happened to it. */
const sentFileSchema = fileSchema.extend({
  status: z.enum(SAVED_DOCUMENT_STATUSES),
  issueCode: z.enum(ISSUE_CODES).nullable(),
});

export type SentFile = z.infer<typeof sentFileSchema>;

/** A document of the advisor, as the API answers it and the browser shows it. */
export const documentStateSchema = z.object({
  /** What finds this document among the others. */
  key: z.string(),
  /** What a person reads as its name. */
  name: z.string(),
  type: z.enum(DOCUMENT_TYPES),
  /** The onboarding asks for it. If not, the advisor added it. */
  isRequired: z.boolean(),
  status: z.enum(DOCUMENT_STATUSES),
  /** The current file. Empty when the document is needed. */
  file: fileSchema.nullable(),
  /** Why the last file or signature is not accepted, or null. */
  issueCode: z.enum(ISSUE_CODES).nullable(),
  /** The first step with an empty detail that this form shows. Until it is filled in, nobody can read or sign the form. */
  missingStep: z.enum(STEP_IDS).nullable(),
  /** When the saved document got its last status, or null when nothing was saved. */
  statusChangedAt: z.iso.datetime().nullable(),
  /** The check takes too long, so the advisor can start it again. */
  canCheckAgain: z.boolean(),
  /** Every file that was sent for it, newest first. The current one is in it too. */
  history: z.array(sentFileSchema),
});

export type DocumentState = z.infer<typeof documentStateSchema>;

/** A document that the onboarding asks for. */
export type RequiredDocument = DocumentState & { type: RequiredType };
