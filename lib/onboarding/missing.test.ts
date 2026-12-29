import { expect, it } from "vitest";

import type { DocumentStatus, DocumentType } from "@/lib/documents/constants";
import { getDocumentStates } from "@/lib/documents/rules";
import type { DocumentState } from "@/lib/documents/types";
import { COMPLETE_DETAILS, EMAIL_ONLY_DETAILS } from "@/testing/onboarding";

import { getMissing } from "./missing";
import type { MissingItem, OnboardingDetails } from "./types";

type Missing = Partial<Record<MissingItem["step"], MissingItem["name"][]>>;

/** The documents this advisor needs, all with the same status, except these. */
function createDocuments(
  details: OnboardingDetails,
  status: DocumentStatus,
  exceptions: Partial<Record<DocumentType, DocumentStatus>> = {},
) {
  return getDocumentStates(details, []).map((document) => ({
    ...document,
    status: exceptions[document.type] ?? status,
  }));
}

it.each<{
  onboarding: string;
  details: OnboardingDetails;
  documents: DocumentState[];
  missing: Missing;
}>([
  {
    onboarding: "with only an email",
    details: EMAIL_ONLY_DETAILS,
    documents: createDocuments(EMAIL_ONLY_DETAILS, "needed"),
    missing: {
      identity: ["legalName", "dateOfBirth", "street", "city", "state", "zipCode"],
      registration: ["hasOutsideActivities"],
      transition: ["isMoving"],
      documents: ["photo_id", "form_u4"],
    },
  },
  {
    onboarding: "with some answers",
    details: { ...COMPLETE_DETAILS, city: null, outsideActivities: null, lastDay: null },
    documents: createDocuments(COMPLETE_DETAILS, "uploaded", {
      form_u4: "needed",
      custodian_package: "signed",
      outside_activities_form: "needed",
    }),
    missing: {
      identity: ["city"],
      registration: ["outsideActivities"],
      transition: ["lastDay"],
      documents: ["outside_activities_form", "form_u4"],
    },
  },
  {
    onboarding: "with everything, except the CRD number",
    details: { ...COMPLETE_DETAILS, crdNumber: null },
    documents: createDocuments(COMPLETE_DETAILS, "uploaded", {
      form_u4: "signed",
      custodian_package: "signed",
    }),
    missing: {},
  },
])("says what is missing in an onboarding $onboarding", ({ details, documents, missing }) => {
  const expected = Object.entries(missing).flatMap(([step, names]) =>
    names.map((name) => ({ step, name })),
  );
  expect(getMissing(details, documents)).toEqual(expected);
});
