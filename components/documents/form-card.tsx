"use client";

import { Button } from "@toraline.tech/ui";

import { DETAILS_CHANGED, DOCUMENTS } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";
import { FORM_CARD } from "@/lib/forms/constants";
import { getStep } from "@/lib/onboarding/steps";

import { DocumentCard } from "./document-card";
import { FileLinks } from "./file-links";

type FormCardProps = {
  document: DocumentState;
  /** One line about the form. */
  description: string;
  /** Opens the form. */
  onRead: () => void;
};

/** The card of a form that the advisor reads and signs. */
export function FormCard({ document, description, onRead }: FormCardProps) {
  const { status, file, issueCode, missingStep } = document;

  return (
    <DocumentCard document={document} description={description}>
      {issueCode === DETAILS_CHANGED && <p className="text-error text-sm">{FORM_CARD.signAgain}</p>}
      {missingStep && (
        <p className="text-body text-sm">{`Complete ${getStep(missingStep).name} first.`}</p>
      )}
      {status === "needed" && (
        <Button disabled={missingStep !== null} onClick={onRead}>
          {FORM_CARD.readAndSign}
        </Button>
      )}
      {file && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <FileLinks id={file.id} name={DOCUMENTS[document.type].name} />
        </div>
      )}
    </DocumentCard>
  );
}
