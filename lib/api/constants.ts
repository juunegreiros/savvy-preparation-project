/** The codes of the errors that the app's API answers. The browser compares these, never the messages. */
export const API_ERROR = {
  invalidBody: "INVALID_BODY",
  notFound: "NOT_FOUND",
  alreadyStarted: "ALREADY_STARTED",
  emailUsed: "EMAIL_USED",
  alreadySubmitted: "ALREADY_SUBMITTED",
  documentNotNeeded: "DOCUMENT_NOT_NEEDED",
  unexpected: "UNEXPECTED",
} as const;

export type ApiErrorCode = (typeof API_ERROR)[keyof typeof API_ERROR];
