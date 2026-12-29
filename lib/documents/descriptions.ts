import { getCustodianName } from "../onboarding/constants";
import type { OnboardingDetails } from "../onboarding/types";

import { ADDED_BY_YOU } from "./constants";
import type { DocumentState } from "./types";

/** Returns one line about a document, with the details of this advisor in it. */
export function describeDocument(
  { type, isRequired }: Pick<DocumentState, "type" | "isRequired">,
  { previousFirm, custodian }: OnboardingDetails,
): string {
  if (!isRequired) return ADDED_BY_YOU;
  switch (type) {
    case "photo_id":
      return "Your driver’s license or passport";
    case "outside_activities_form":
      return "Needed because you answered Yes";
    case "previous_firm_agreement":
      return `Your agreement with ${previousFirm ?? "your previous firm"}`;
    case "form_u4":
      return "Your registration form";
    case "custodian_package":
      return custodian
        ? `${getCustodianName(custodian)} forms for your clients’ accounts`
        : "Forms for your clients’ accounts";
    case "other":
      return ADDED_BY_YOU;
  }
}
