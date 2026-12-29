import { getCustodianName } from "../onboarding/constants";
import type { OnboardingDetails } from "../onboarding/types";

import type { DocumentType } from "./constants";

/** Returns one line about a needed document, with the details of this advisor in it. */
export function describeDocument(
  type: DocumentType,
  { previousFirm, custodian }: OnboardingDetails,
): string {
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
  }
}
