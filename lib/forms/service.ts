import "server-only";

import { createHash } from "node:crypto";

import { API_ERROR, type ApiErrorCode } from "@/lib/api/constants";
import type { FieldMessages } from "@/lib/api/responses";
import { DOCUMENTS, type FormType } from "@/lib/documents/constants";
import { documentRepository, type DocumentFile } from "@/lib/documents/repository";
import { getOnboarding } from "@/lib/onboarding/service";
import type { OnboardingDetails, OnboardingState } from "@/lib/onboarding/types";

import { getFormContent } from "./content";
import { getShownValues } from "./fields";
import { makePdf } from "./make-pdf";

type Refusal = { ok: false; error: ApiErrorCode; fields?: FieldMessages };

/** The PDF of a form with the version of the details in it, or why there is none. */
type ReadFormResult = { ok: true; file: DocumentFile; version: string } | Refusal;

/** The new state of the onboarding, or why the signature was refused. */
type SignFormResult = { ok: true; state: OnboardingState } | Refusal;

type SignFormInput = {
  advisorId: string;
  type: FormType;
  /** What the advisor typed. */
  name: string;
  /** The version of the form that the advisor read. */
  version: string;
};

/** Two versions are equal only when the form shows the same details. */
function getVersion(type: FormType, details: OnboardingDetails): string {
  return createHash("sha256")
    .update(JSON.stringify(getShownValues(type, details)))
    .digest("hex");
}

/** Compares two names as a person reads them: extra spaces and the kind of apostrophe don't count. */
function isSameName(first: string, second: string): boolean {
  const simplify = (name: string) =>
    name.normalize("NFC").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
  return simplify(first) === simplify(second);
}

function getFileName(type: FormType, ending = ""): string {
  return `${DOCUMENTS[type].name.toLowerCase().replaceAll(" ", "-")}${ending}.pdf`;
}

/** Finds the onboarding of an advisor who needs this form and filled in everything in it. */
async function findReadyOnboarding(
  advisorId: string,
  type: FormType,
): Promise<{ ok: true; onboarding: OnboardingState; isSigned: boolean } | Refusal> {
  const onboarding = await getOnboarding(advisorId);
  if (!onboarding) return { ok: false, error: API_ERROR.notFound };
  const form = onboarding.documents.find((document) => document.type === type);
  if (!form) return { ok: false, error: API_ERROR.documentNotNeeded };
  if (form.missingStep) return { ok: false, error: API_ERROR.detailMissing };
  return { ok: true, onboarding, isSigned: form.status === "signed" };
}

/** Makes the PDF of a form from the saved details. Nothing is saved. */
export async function readForm(advisorId: string, type: FormType): Promise<ReadFormResult> {
  const result = await findReadyOnboarding(advisorId, type);
  if (!result.ok) return result;
  const { details } = result.onboarding;
  const file = await makePdf(getFormContent(type, details));
  return {
    ok: true,
    file: { file, fileName: getFileName(type) },
    version: getVersion(type, details),
  };
}

/** Signs a form: saves its PDF with the name and the date on the last page. */
export async function signForm(input: SignFormInput): Promise<SignFormResult> {
  const { advisorId, type, name, version } = input;
  const result = await findReadyOnboarding(advisorId, type);
  if (!result.ok) return result;

  const { onboarding, isSigned } = result;
  const { details, submittedAt } = onboarding;
  if (submittedAt) return { ok: false, error: API_ERROR.alreadySubmitted };
  if (isSigned) return { ok: false, error: API_ERROR.alreadySigned };
  // The advisor changed a detail in another tab, so the form they read is not the one to sign.
  if (version !== getVersion(type, details)) return { ok: false, error: API_ERROR.formChanged };

  const legalName = details.legalName ?? "";
  if (!isSameName(name, legalName)) {
    const message = `Type your legal name exactly: ${legalName}`;
    return { ok: false, error: API_ERROR.wrongName, fields: { name: message } };
  }

  await documentRepository.add({
    advisorId,
    type,
    status: "signed",
    file: await makePdf(getFormContent(type, details), { name: legalName, signedAt: new Date() }),
    fileName: getFileName(type, "-signed"),
    signedName: legalName,
  });
  const state = await getOnboarding(advisorId);
  return state ? { ok: true, state } : { ok: false, error: API_ERROR.notFound };
}
