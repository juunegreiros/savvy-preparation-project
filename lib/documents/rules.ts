import { getMissingStep } from "@/lib/forms/fields";
import type { OnboardingDetails } from "@/lib/onboarding/types";
import { isCheckSlow } from "@/lib/verification/rules";

import { DELETE_REFUSALS, DETAILS_CHANGED, DOCUMENTS, type DocumentType } from "./constants";
import { getHistory } from "./history";
import type { AddedDocument, DocumentRecord } from "./repository";
import type { DocumentState, RequiredDocument } from "./types";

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

type StateInput = Pick<DocumentState, "key" | "name" | "type" | "isRequired"> & {
  details: OnboardingDetails;
  /** The files of this document only. */
  records: DocumentRecord[];
};

function getDocumentState({ details, records, ...document }: StateInput): DocumentState {
  const { type } = document;
  const current = findCurrentDocument(records, type);
  const issueCode = current?.issueCode ?? null;
  const shared = {
    ...document,
    issueCode,
    missingStep: getMissingStep(type, details),
    statusChangedAt: current?.statusChangedAt.toISOString() ?? null,
    canCheckAgain: current !== undefined && isCheckSlow(current),
    history: getHistory(records, type),
  };
  if (!current || issueCode === DETAILS_CHANGED) {
    return { ...shared, status: "needed", file: null };
  }
  const { id, fileName, status, createdAt, signedName, sizeInBytes } = current;
  const file = { id, fileName, createdAt: createdAt.toISOString(), signedName, sizeInBytes };
  return { ...shared, status, file };
}

/** Returns every document the advisor needs now, and then the ones they added, oldest first, with their status. */
export function getDocumentStates(
  details: OnboardingDetails,
  records: DocumentRecord[],
  added: AddedDocument[] = [],
): DocumentState[] {
  const getFilesOf = (addedDocumentId: string | null) =>
    records.filter((record) => record.addedDocumentId === addedDocumentId);
  const requiredFiles = getFilesOf(null);

  const required = getNeededDocuments(details).map((type) =>
    getDocumentState({
      key: type,
      name: DOCUMENTS[type].name,
      type,
      isRequired: true,
      details,
      records: requiredFiles,
    }),
  );
  const addedByAdvisor = added
    .toSorted((first, second) => first.createdAt.getTime() - second.createdAt.getTime())
    .map(({ id, type, name }) =>
      getDocumentState({
        key: id,
        name: name ?? DOCUMENTS[type].name,
        type,
        isRequired: false,
        details,
        records: getFilesOf(id),
      }),
    );
  return [...required, ...addedByAdvisor];
}

/** Says if the onboarding asks for a document. If not, the advisor added it, and the onboarding ignores it. */
export function isRequiredDocument(document: DocumentState): document is RequiredDocument {
  return document.isRequired;
}

/** Returns why a document can't be deleted, or null when it can. */
export function getDeleteRefusal({
  isRequired,
  history,
}: Pick<DocumentState, "isRequired" | "history">): string | null {
  if (isRequired) return DELETE_REFUSALS.required;
  if (history.some(({ status }) => status === "verified")) return DELETE_REFUSALS.validated;
  return history[0]?.status === "checking" ? DELETE_REFUSALS.validating : null;
}
