"use client";

import { Button } from "@toraline.tech/ui";

import { DOCUMENTS, UPLOAD_CARD } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";

import { DocumentCard } from "./document-card";
import { FileButton } from "./file-button";
import { FileLinks, TEXT_ACTION_CLASS } from "./file-links";
import { useUpload } from "./use-upload";

type UploadCardProps = {
  document: DocumentState;
  /** One line about the document. The name of the file replaces it after an upload. */
  description: string;
};

/** The card of a document that the advisor uploads. When an upload fails, the file before it stays. */
export function UploadCard({ document, description }: UploadCardProps) {
  const { upload, isUploading, problem, tryAgain } = useUpload(document.type);
  const look = document.file
    ? ({ variant: "ghost", size: "sm", className: TEXT_ACTION_CLASS } as const)
    : // Try again is next to it, and is then the main action.
      ({ variant: tryAgain ? "secondary" : "primary" } as const);

  return (
    <DocumentCard document={document} description={document.file?.fileName ?? description}>
      {problem && (
        <p role="alert" className="text-error text-sm">
          {problem}
        </p>
      )}
      {tryAgain && (
        <Button loading={isUploading} onClick={tryAgain}>
          {UPLOAD_CARD.tryAgain}
        </Button>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {document.file && <FileLinks id={document.file.id} name={DOCUMENTS[document.type].name} />}
        <FileButton
          {...look}
          label={document.file ? UPLOAD_CARD.replace : UPLOAD_CARD.chooseFile}
          documentName={DOCUMENTS[document.type].name}
          isUploading={isUploading}
          onChoose={upload}
        />
      </div>
    </DocumentCard>
  );
}
