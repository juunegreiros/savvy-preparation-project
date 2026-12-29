import { formatDay, getIdentityRows, NO_CRD_NUMBER } from "../forms/content";
import { getCustodianName, REGISTRATION_FORM, TRANSITION_FORM } from "../onboarding/constants";
import type { OnboardingDetails } from "../onboarding/types";

import type { DocumentType } from "./constants";

type Row = [label: string, value: string];

const OUTSIDE_ACTIVITIES = "Outside activities";
const NO_ACTIVITIES = "None";

/** Returns the details of the advisor that are in a document, with their labels. */
export function getDocumentDetails(type: DocumentType, details: OnboardingDetails): Row[] {
  const { crdNumber, outsideActivities, previousFirm, lastDay, custodian } = details;
  const activities: Row = [OUTSIDE_ACTIVITIES, outsideActivities ?? NO_ACTIVITIES];
  const firm: Row = [TRANSITION_FORM.previousFirm, previousFirm ?? ""];

  switch (type) {
    case "photo_id":
    case "other":
      return getIdentityRows(details);
    case "outside_activities_form":
      return [activities];
    case "form_u4":
      return [
        ...getIdentityRows(details),
        [REGISTRATION_FORM.crdNumber, crdNumber ?? NO_CRD_NUMBER],
        activities,
      ];
    case "previous_firm_agreement":
      return [firm, [TRANSITION_FORM.lastDay, formatDay(lastDay)]];
    case "custodian_package":
      return [
        ...getIdentityRows(details),
        [TRANSITION_FORM.custodian, custodian ? getCustodianName(custodian) : ""],
        firm,
      ];
  }
}
