import { getMissingStep } from "@/lib/forms/fields";
import type { OnboardingDetails } from "@/lib/onboarding/types";
import { isCheckSlow } from "@/lib/verification/rules";

import { DETAILS_CHANGED, DOCUMENTS, type DocumentType } from "./constants";
import { getHistory } from "./history";
import type { DocumentRecord } from "./repository";
import type { DocumentState } from "./types";

type Answers = Pick<OnboardingDetails, "hasOutsideActivities" | "isMoving">;

/** Returns the documents that the two answers of the advisor ask for. */
export function getNeededDocuments({ hasOutsideActivities, isMoving }: Answers): DocumentType[] {
  const needed: DocumentType[] = ["photo_id"];
  if (hasOutsideActivities) needed.push("outside_activities_form");
  if (isMoving) needed.push("previous_firm_agreement");
  needed.push("form_u4");
  if (isMoving) needed.push("custodian_package");
  return needed;
}

/** Returns the newest document of a type. The older ones are its history. */
function findCurrentDocument(
  records: DocumentRecord[],
  type: DocumentType,
): DocumentRecord | undefined {
  return records
    .filter((record) => record.type === type)
    .toSorted((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
    .at(0);
}

/** Returns every document the advisor needs now, with its status. */
export function getDocumentStates(
  details: OnboardingDetails,
  records: DocumentRecord[],
): DocumentState[] {
  return getNeededDocuments(details).map((type) => {
    const current = findCurrentDocument(records, type);
    const issueCode = current?.issueCode ?? null;
    const missingStep = getMissingStep(type, details);
    const statusChangedAt = current?.statusChangedAt.toISOString() ?? null;
    const canCheckAgain = current !== undefined && isCheckSlow(current);
    const history = getHistory(records, type);
    const shared = {
      key: type,
      name: DOCUMENTS[type].name,
      type,
      issueCode,
      missingStep,
      statusChangedAt,
      canCheckAgain,
      history,
    };
    if (!current || issueCode === DETAILS_CHANGED) {
      return { ...shared, status: "needed", file: null };
    }
    const { id, fileName, status, createdAt, signedName, sizeInBytes } = current;
    const file = { id, fileName, createdAt: createdAt.toISOString(), signedName, sizeInBytes };
    return { ...shared, status, file };
  });
}
