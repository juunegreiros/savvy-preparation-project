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

/** The documents that the advisor brings as a file. */
export const UPLOAD_TYPES = [
  "photo_id",
  "outside_activities_form",
  "previous_firm_agreement",
] as const satisfies DocumentType[];

/** The documents that the app makes, and the advisor reads and signs. */
export const FORM_TYPES = ["form_u4", "custodian_package"] as const satisfies DocumentType[];

export type FormType = (typeof FORM_TYPES)[number];

export const MAX_FILE_MEGABYTES = 4;

/** The name of the file in the body of an upload. */
export const UPLOAD_FIELD = "file";

/** For the demo: a file with this in its name makes the upload fail. */
export const DEMO_FAILURE_NAME = "fail";

/** The statuses of a saved document. */
export const SAVED_DOCUMENT_STATUSES = [
  "uploaded",
  "checking",
  "needs_fix",
  "verified",
  "signed",
] as const;

export type SavedDocumentStatus = (typeof SAVED_DOCUMENT_STATUSES)[number];

/** What a check can find wrong in a file. */
export const FILE_ISSUE_CODES = [
  "expired",
  "incomplete",
  "unreadable",
  "unsigned",
  "mismatch",
] as const;

export type FileIssueCode = (typeof FILE_ISSUE_CODES)[number];

/** Why a saved document is not accepted. */
export const ISSUE_CODES = [...FILE_ISSUE_CODES, "details_changed"] as const;

export type IssueCode = (typeof ISSUE_CODES)[number];

/** The issue of a signed form whose details changed after the signature. */
export const DETAILS_CHANGED: IssueCode = "details_changed";

/** A document with nothing saved is "needed". */
export const DOCUMENT_STATUSES = ["needed", ...SAVED_DOCUMENT_STATUSES] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

/** What a person reads for each status. */
export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  needed: "Needed",
  uploaded: "Uploaded",
  checking: "Validating",
  needs_fix: "Needs fix",
  verified: "Verified",
  signed: "Signed",
};

type DocumentInfo = {
  name: string;
  /** The step whose details the document proves. */
  category: StepId;
};

export const DOCUMENTS: Record<DocumentType, DocumentInfo> = {
  photo_id: {
    name: "Photo ID",
    category: "identity",
  },
  outside_activities_form: {
    name: "Outside business activities form",
    category: "registration",
  },
  form_u4: {
    name: "Form U4",
    category: "registration",
  },
  previous_firm_agreement: {
    name: "Agreement with previous firm",
    category: "transition",
  },
  custodian_package: {
    name: "Custodian package",
    category: "transition",
  },
};

/** The texts of the Documents step. */
export const DOCUMENTS_STEP = {
  uploadRule: `PDF only, up to ${MAX_FILE_MEGABYTES} MB each.`,
  uploadTitle: "Upload",
  signTitle: "Read and sign",
} as const;

/** The texts of the card of a document that the advisor uploads. */
export const UPLOAD_CARD = {
  chooseFile: "Choose file",
  replace: "Replace",
  tryAgain: "Try again",
  failed: "Upload failed. Check your connection.",
} as const;

/** The texts of Document Manager, the page of the documents after the submit. */
export const DOCUMENT_LIST = {
  intro: "Upload your documents, send them for validation and follow each one.",
  loading: "Loading your documents",
  open: "Open",
  loadFailed: "We couldn’t load your documents",
  filesAreSafe: "Your files are safe.",
  tryAgain: "Try again",
} as const;

/** The texts of the drawer of one document. */
export const DOCUMENT_DRAWER = {
  details: "Your details",
  edit: "Edit",
  uploadNewFile: "Upload a new file",
  checkedAgain: "We validate it again after you upload a file.",
  signature: "Signature",
  signedBy: "Signed by",
  signedAt: "Signed at",
} as const;

/** The texts of the history of a document. */
export const DOCUMENT_HISTORY = { title: "History", rejected: "Rejected" } as const;

/** The texts of the small form that corrects a detail after the submit. */
export const EDIT_DETAILS = {
  title: "Edit your details",
  description:
    "If you correct something that is in a signed form, you sign that form again. Then upload your document again, so we can validate it.",
  cancel: "Cancel",
  save: "Save",
} as const;

/** What happened to a document, before the day and the time. */
export const DOCUMENT_EVENTS = {
  uploaded: "Uploaded",
  verified: "Verified",
  signed: "Signed",
} as const;

/** What the advisor reads about a needed document with nothing saved. */
export const NOTHING_SAVED = "We don’t have this document yet.";

/** Keeps the height of a line until the browser writes its text. */
export const EMPTY_LINE = "\u00a0";

/** The texts of the links of a saved file. */
export const FILE_LINKS = { view: "View", download: "Download" } as const;
