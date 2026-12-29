import type { StepId } from "../onboarding/steps";

/** The types of the documents, in the order of the database. */
export const DOCUMENT_TYPES = [
  "photo_id",
  "outside_activities_form",
  "form_u4",
  "previous_firm_agreement",
  "custodian_package",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

/** The statuses of a saved document. */
export const SAVED_DOCUMENT_STATUSES = [
  "uploaded",
  "checking",
  "needs_fix",
  "verified",
  "signed",
] as const;

/** A document with nothing saved is "needed". */
export const DOCUMENT_STATUSES = ["needed", ...SAVED_DOCUMENT_STATUSES] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

/** What a person reads for each status. */
export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  needed: "Needed",
  uploaded: "Uploaded",
  checking: "Checking",
  needs_fix: "Needs fix",
  verified: "Verified",
  signed: "Signed",
};

/** What the advisor does with a document: bring a file, or read and sign a form of the app. */
export type DocumentAction = "upload" | "sign";

type DocumentInfo = {
  name: string;
  /** The step whose details the document proves. */
  category: StepId;
  action: DocumentAction;
  /** One line about the document. */
  description: string;
};

export const DOCUMENTS: Record<DocumentType, DocumentInfo> = {
  photo_id: {
    name: "Photo ID",
    category: "identity",
    action: "upload",
    description: "Your driver’s license or passport",
  },
  outside_activities_form: {
    name: "Outside business activities form",
    category: "registration",
    action: "upload",
    description: "Your form for the activities outside Savvy",
  },
  form_u4: {
    name: "Form U4",
    category: "registration",
    action: "sign",
    description: "Your registration form",
  },
  previous_firm_agreement: {
    name: "Agreement with previous firm",
    category: "transition",
    action: "upload",
    description: "Your agreement with the firm you are leaving",
  },
  custodian_package: {
    name: "Custodian package",
    category: "transition",
    action: "sign",
    description: "Forms for your clients’ accounts",
  },
};

/** The texts of the Documents step. */
export const DOCUMENTS_STEP = {
  uploadTitle: "Upload",
  signTitle: "Read and sign",
} as const;
