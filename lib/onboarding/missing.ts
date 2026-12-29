import { isRequiredDocument } from "@/lib/documents/rules";
import type { DocumentState } from "@/lib/documents/types";

import { MISSING_TEXTS } from "./constants";
import type { StepId } from "./steps";
import type { MissingItem, OnboardingDetails } from "./types";

type MissingName = MissingItem["name"];
type RequiredDetail = Extract<MissingName, keyof OnboardingDetails>;
type RequiredDetails = { step: StepId; names: RequiredDetail[] };

const IDENTITY_DETAILS: RequiredDetail[] = [
  "legalName",
  "dateOfBirth",
  "street",
  "city",
  "state",
  "zipCode",
];
const MOVE_DETAILS: RequiredDetail[] = ["previousFirm", "lastDay", "custodian"];

/** The details that this advisor must fill in, by step. The CRD number is never one of them. */
function getRequiredDetails({
  hasOutsideActivities,
  isMoving,
}: OnboardingDetails): RequiredDetails[] {
  return [
    { step: "identity", names: IDENTITY_DETAILS },
    {
      step: "registration",
      names: hasOutsideActivities
        ? ["hasOutsideActivities", "outsideActivities"]
        : ["hasOutsideActivities"],
    },
    { step: "transition", names: isMoving ? ["isMoving", ...MOVE_DETAILS] : ["isMoving"] },
  ];
}

/** Returns everything that is missing before the submit, in the order of the steps. A saved detail is always valid. */
export function getMissing(details: OnboardingDetails, documents: DocumentState[]): MissingItem[] {
  const missingDetails = getRequiredDetails(details).flatMap(({ step, names }) =>
    names.filter((name) => details[name] === null).map((name) => ({ step, name })),
  );
  const missingDocuments = documents
    .filter(isRequiredDocument)
    .filter(({ status }) => status === "needed")
    .map(({ type }): MissingItem => ({ step: "documents", name: type }));
  return [...missingDetails, ...missingDocuments];
}

/** Returns what the advisor has to do for each missing thing, by its name. */
export function getMissingMessages(missing: MissingItem[]): Record<string, string> {
  return Object.fromEntries(missing.map(({ name }) => [name, MISSING_TEXTS[name]]));
}
