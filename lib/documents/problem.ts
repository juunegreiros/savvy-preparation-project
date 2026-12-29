import { MISSING_TEXTS } from "../onboarding/constants";
import { ISSUES, type Issue } from "../verification/issues";

import { NOTHING_SAVED, type DocumentType, type IssueCode } from "./constants";

/** Returns what is wrong with a document that the advisor has to act on, and how to fix it. */
export function getDocumentProblem(type: DocumentType, issueCode: IssueCode | null): Issue {
  if (issueCode) return ISSUES[issueCode];
  return { message: NOTHING_SAVED, fix: `${MISSING_TEXTS[type]}.` };
}
