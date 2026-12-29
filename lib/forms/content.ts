import type { FormType } from "@/lib/documents/constants";
import { getCustodianName } from "@/lib/onboarding/constants";
import type { OnboardingDetails } from "@/lib/onboarding/types";

/** What a form says when the advisor has no CRD number. */
export const NO_CRD_NUMBER = "None yet";

export type FormSection = {
  title: string;
  /** Labels with their values. */
  rows?: [label: string, value: string][];
  paragraphs?: string[];
};

/** What a form says. Each item of `pages` is one page. */
export type FormContent = {
  title: string;
  subtitle: string;
  pages: FormSection[][];
};

/** Writes a saved day, 1990-04-12, as people in the United States read it: 04/12/1990. */
export function formatDay(day: string | null): string {
  const [year, month, date] = (day ?? "").split("-");
  return `${month}/${date}/${year}`;
}

/** Returns the legal name, the date of birth and the address, with their labels. */
export function getIdentityRows(details: OnboardingDetails): [label: string, value: string][] {
  const { legalName, dateOfBirth, street, city, state, zipCode } = details;
  return [
    ["Legal name", legalName ?? ""],
    ["Date of birth", formatDay(dateOfBirth)],
    ["Address", `${street}, ${city}, ${state} ${zipCode}`],
  ];
}

const ACKNOWLEDGMENT = "I confirm that the information in this form is true and complete.";

function getFormU4(details: OnboardingDetails): FormContent {
  return {
    title: "Form U4",
    subtitle: "Uniform Application for Securities Industry Registration or Transfer",
    pages: [
      [
        {
          title: "1. General information",
          rows: [...getIdentityRows(details), ["CRD number", details.crdNumber ?? NO_CRD_NUMBER]],
        },
        {
          title: "2. Registration",
          paragraphs: [
            "The person named in this form asks to register as an investment adviser representative, under Savvy.",
          ],
        },
        {
          title: "3. Outside business activities",
          rows: [["Activity", details.outsideActivities ?? "None"]],
        },
      ],
      [
        {
          title: "Terms of the registration",
          paragraphs: [
            "This page is sample text. The real Form U4 has more questions here, for example about earlier jobs and disclosures.",
            "The person who signs keeps the information in this form up to date. When a detail changes, they sign a new form.",
            "The person who signs answers questions about this form, and gives the documents that prove what it says.",
            "A registration starts only after the regulator accepts it. Until then, the person doesn’t give investment advice under Savvy.",
          ],
        },
      ],
      [{ title: "4. Acknowledgment", paragraphs: [ACKNOWLEDGMENT] }],
    ],
  };
}

function getCustodianPackage(details: OnboardingDetails): FormContent {
  const custodian = details.custodian ? getCustodianName(details.custodian) : "";
  return {
    title: "Custodian package",
    subtitle: `${custodian} forms for the accounts of your clients`,
    pages: [
      [
        { title: "1. General information", rows: getIdentityRows(details) },
        {
          title: "2. Transition",
          rows: [
            ["Custodian", custodian],
            ["Previous firm", details.previousFirm ?? ""],
          ],
          paragraphs: [
            `The person named in this form asks to work with client accounts that ${custodian} holds.`,
          ],
        },
      ],
      [
        {
          title: "Terms of the accounts",
          paragraphs: [
            "This page is sample text. A real custodian package has more pages here, for example about fees and trading.",
            `${custodian} holds the money and the investments of the clients. The advisor never holds them.`,
            "Each client decides if their account moves, and signs their own forms.",
            "The person who signs keeps the information in this form up to date. When a detail changes, they sign a new form.",
          ],
        },
      ],
      [{ title: "3. Acknowledgment", paragraphs: [ACKNOWLEDGMENT] }],
    ],
  };
}

const CONTENT: Record<FormType, (details: OnboardingDetails) => FormContent> = {
  form_u4: getFormU4,
  custodian_package: getCustodianPackage,
};

/** Returns what a form says, with the details of this advisor in it. */
export function getFormContent(type: FormType, details: OnboardingDetails): FormContent {
  return CONTENT[type](details);
}
