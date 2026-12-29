/** The documents that the onboarding can ask for. */
export const REQUIRED_TYPES = [
  "photo_id",
  "outside_activities_form",
  "form_u4",
  "previous_firm_agreement",
  "custodian_package",
] as const;

export type RequiredType = (typeof REQUIRED_TYPES)[number];

/** The types of the documents, in the order of the database. "other" is a document that only the advisor knows. */
export const DOCUMENT_TYPES = [...REQUIRED_TYPES, "other"] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

/** The documents that the advisor brings as a file. */
export const UPLOAD_TYPES = [
  "photo_id",
  "outside_activities_form",
  "previous_firm_agreement",
] as const satisfies DocumentType[];

/** The documents that the advisor can add in Document Manager. */
export const ADDABLE_TYPES = [...UPLOAD_TYPES, "other"] as const satisfies DocumentType[];

/** The documents that the app makes, and the advisor reads and signs. */
export const FORM_TYPES = ["form_u4", "custodian_package"] as const satisfies DocumentType[];

export type FormType = (typeof FORM_TYPES)[number];

export const MAX_FILE_MEGABYTES = 4;

/** The longest name that the advisor can give to a document. */
export const MAX_NAME_LENGTH = 80;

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

/** A document in Document Manager. An upload that runs, or that failed, is only in the browser. */
export type LineStatus = DocumentStatus | "uploading" | "upload_failed";

/** What a person reads for each status. */
export const DOCUMENT_STATUS_LABELS: Record<LineStatus, string> = {
  needed: "Needed",
  uploading: "Uploading",
  upload_failed: "Upload failed",
  uploaded: "Uploaded",
  checking: "Validating",
  needs_fix: "Needs fix",
  verified: "Verified",
  signed: "Signed",
};

export const DOCUMENTS: Record<DocumentType, { name: string }> = {
  photo_id: { name: "Photo ID" },
  outside_activities_form: { name: "Outside business activities form" },
  form_u4: { name: "Form U4" },
  previous_firm_agreement: { name: "Agreement with previous firm" },
  custodian_package: { name: "Custodian package" },
  other: { name: "Another document" },
};

/** What a person reads under the name of a document that they added. */
export const ADDED_BY_YOU = "Added by you";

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
  loadFailed: "We couldn’t load your documents",
  filesAreSafe: "Your files are safe.",
  tryAgain: "Try again",
} as const;

/** What the advisor can filter the table by. */
export const DOCUMENT_FILTERS = ["all", "needs_action", "validating", "done"] as const;

export type DocumentFilter = (typeof DOCUMENT_FILTERS)[number];

/** A document is in one group, which its status decides. The order is the first order of the table. */
export type DocumentGroup = Exclude<DocumentFilter, "all">;

export const STATUS_GROUPS: Record<LineStatus, DocumentGroup> = {
  needed: "needs_action",
  uploading: "needs_action",
  upload_failed: "needs_action",
  uploaded: "needs_action",
  needs_fix: "needs_action",
  checking: "validating",
  verified: "done",
  signed: "done",
};

export const DOCUMENT_FILTER_LABELS: Record<DocumentFilter, string> = {
  all: "All",
  needs_action: "Needs action",
  validating: "Validating",
  done: "Done",
};

/** What the table says when no document is in the chosen filter. */
export const EMPTY_FILTER_TEXTS: Record<DocumentFilter, string> = {
  all: "You have no documents.",
  needs_action: "No document needs action.",
  validating: "No document is being validated.",
  done: "No document is done yet.",
};

/** The columns of the table that can sort it. */
export const SORT_COLUMNS = ["document", "status", "file", "lastUpdate"] as const;

export type SortColumn = (typeof SORT_COLUMNS)[number];

export const SORT_COLUMN_LABELS: Record<SortColumn, string> = {
  document: "Document",
  status: "Status",
  file: "File",
  lastUpdate: "Last update",
};

/** The texts of the table of documents. */
export const DOCUMENT_TABLE = {
  caption: "Your documents",
  filter: "Show",
  seeDetails: "See details",
  signInTheApp: "You sign this form in the app.",
  now: "Now",
  getActionsLabel: (name: string) => `Actions of ${name}`,
  getEarlierFilesLabel: (count: number) =>
    count === 1 ? "1 earlier file" : `${count} earlier files`,
} as const;

/** What the advisor can do about each status. A document with a problem says the problem in its place. */
export const STATUS_HINTS: Record<LineStatus, string> = {
  needed: "Nothing was sent yet. Upload the file.",
  uploading: "Wait until the upload ends.",
  upload_failed: "Check your connection and try again.",
  uploaded: "Not sent yet. Send it for validation.",
  checking: "We’re validating it. You don’t need to do anything.",
  needs_fix: "Open the details to see what to fix.",
  verified: "Nothing left to do.",
  signed: "Nothing left to do.",
};

/** In the place of the hint, when the validation takes too long. */
export const SLOW_VALIDATION_HINT =
  "This is taking longer than usual. Open the details to start again.";

/** The texts of the details of one document. */
export const DOCUMENT_DETAILS = {
  yourDetails: "Your details",
  edit: "Edit",
  uploadNewFile: "Upload new file",
  earlierFiles: "Earlier files",
  newerFile: "A newer file was sent.",
} as const;

/** What a person reads about a file that is not the current one any more. */
export const EARLIER_FILE_LABELS = {
  notValidated: "Not validated",
  outdated: "Outdated",
  rejected: "Rejected",
} as const;

export type EarlierFileResult = keyof typeof EARLIER_FILE_LABELS;

/** What happened to an earlier file, from its last status. */
export const EARLIER_FILE_RESULTS: Record<SavedDocumentStatus, EarlierFileResult> = {
  uploaded: "notValidated",
  checking: "notValidated",
  verified: "outdated",
  signed: "outdated",
  needs_fix: "rejected",
};

/** The texts of the small form that corrects a detail after the submit. */
export const EDIT_DETAILS = {
  title: "Edit your details",
  description:
    "If you correct something that is in a signed form, you sign that form again. Then upload your document again, and send it for validation.",
  cancel: "Cancel",
  save: "Save",
} as const;

/** What Home says about a file that was uploaded and not sent. */
export const NOT_SENT = { message: "Not sent yet.", fix: "Send it for validation." } as const;

/** What the advisor reads about a needed document with nothing saved. */
export const NOTHING_SAVED = "We don’t have this document yet.";

/** The texts of sending a file for validation. */
export const SEND = {
  label: "Send for validation",
  nothingToSend: "There is no new file to send.",
  failed: "We couldn’t send the file. Check your connection and try again.",
} as const;

/** The texts of an upload in Document Manager. */
export const UPLOAD = {
  drop: "Drop your PDF here",
  dropNow: "Drop to upload",
  rule: `PDF only, up to ${MAX_FILE_MEGABYTES} MB`,
  chooseFile: "Choose file",
  tryAgain: "Try again",
  getWrongTypeTitle: (fileName: string) => `${fileName} is not a PDF.`,
  wrongTypeFix: `Choose a PDF up to ${MAX_FILE_MEGABYTES} MB.`,
  getProgressLabel: (fileName: string) => `Upload of ${fileName}`,
  failedTitle: "The upload failed.",
  failedFix: "Check your connection and try again.",
  notUploaded: "not uploaded",
  uploadedTitle: "Not sent yet.",
  uploadedFix: "Check your file, then send it.",
  removeFailed: "We couldn’t remove the file. Check your connection and try again.",
} as const;

/** The texts of the form that adds a document. */
export const ADD_DOCUMENT = {
  open: "Add document",
  title: "Add a document",
  type: "Type of document",
  chooseType: "Choose a type",
  name: "Name of the document",
  file: "File",
  cancel: "Cancel",
  submit: "Add document",
} as const;

/** What the form that adds a document says under a wrong field. */
export const ADD_DOCUMENT_MESSAGES = {
  type: "Choose the type of the document",
  name: "Enter the name of the document",
  longName: `Use up to ${MAX_NAME_LENGTH} characters`,
  file: "Choose a file",
} as const;

/** Why the current file can't be removed. */
export const REMOVE_REFUSALS = {
  uploading: "You can remove it when the upload ends.",
  validating: "You can’t remove a file while we validate it.",
  rejected: "You can’t remove a file we already checked. Upload a new one.",
  verified: "You can’t remove a verified document.",
  signed: "You can’t remove a signed form.",
} as const;

/** Why a document can't be deleted. */
export const DELETE_REFUSALS = {
  required: "You can’t delete a required document.",
  validated: "You can’t delete a validated document.",
  validating: "You can’t delete a document while we validate it.",
} as const;

/** The texts of the dialog that asks before a document is deleted. */
export const DELETE_DOCUMENT = {
  label: "Delete",
  getTitle: (name: string) => `Delete ${name}?`,
  description:
    "This deletes the document and every file you sent for it. You can’t undo this.",
  cancel: "Cancel",
  close: "Close",
  failed: "We couldn’t delete the document. Check your connection and try again.",
} as const;

/** Keeps the height of a line until the browser writes its text. */
export const EMPTY_LINE = "\u00a0";

/** The texts of the links of a saved file. */
export const FILE_LINKS = { view: "View", download: "Download", remove: "Remove" } as const;
