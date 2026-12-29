import { MISSING_TEXTS } from "../onboarding/constants";
import { ISSUES, type Issue } from "../verification/issues";

import { NOT_SENT, NOTHING_SAVED } from "./constants";
import type { RequiredDocument } from "./types";

/** Returns what is wrong with a required document that the advisor has to act on, and how to fix it. */
export function getDocumentProblem({
  type,
  status,
  issueCode,
}: Pick<RequiredDocument, "type" | "status" | "issueCode">): Issue {
  if (issueCode) return ISSUES[issueCode];
  if (status === "uploaded") return NOT_SENT;
  return { message: NOTHING_SAVED, fix: `${MISSING_TEXTS[type]}.` };
}
