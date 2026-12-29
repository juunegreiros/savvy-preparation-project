/** The codes of the errors that the app's API answers. The browser compares these, never the messages. */
export const API_ERROR = {
  invalidBody: "INVALID_BODY",
  notFound: "NOT_FOUND",
  alreadyStarted: "ALREADY_STARTED",
  emailUsed: "EMAIL_USED",
  alreadySubmitted: "ALREADY_SUBMITTED",
  incomplete: "INCOMPLETE",
  documentNotNeeded: "DOCUMENT_NOT_NEEDED",
  notSubmitted: "NOT_SUBMITTED",
  documentNotDeletable: "DOCUMENT_NOT_DELETABLE",
  nothingToSend: "NOTHING_TO_SEND",
  fileNotRemovable: "FILE_NOT_REMOVABLE",
  checkRunning: "CHECK_RUNNING",
  detailMissing: "DETAIL_MISSING",
  alreadySigned: "ALREADY_SIGNED",
  wrongName: "WRONG_NAME",
  formChanged: "FORM_CHANGED",
  unexpected: "UNEXPECTED",
} as const;

export type ApiErrorCode = (typeof API_ERROR)[keyof typeof API_ERROR];
