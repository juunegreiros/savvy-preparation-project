"use client";

import { Button } from "@toraline.tech/ui";
import { useRef, type ChangeEvent } from "react";

import { DOCUMENTS, UPLOAD_CARD } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";

import { DocumentCard } from "./document-card";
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
  const { name } = DOCUMENTS[document.type];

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
        <FileLinks document={document} />
        <FileButton
          documentName={name}
          hasFile={document.file !== null}
          isSecondary={tryAgain !== null}
          isUploading={isUploading}
          onChoose={upload}
        />
      </div>
    </DocumentCard>
  );
}

type FileButtonProps = {
  documentName: string;
  hasFile: boolean;
  /** Try again is next to it, and is the main action. */
  isSecondary: boolean;
  isUploading: boolean;
  onChoose: (file: File) => void;
};

/** Opens the file window of the computer. It is the same button before and after the first file, so it keeps the focus. */
function FileButton({
  documentName,
  hasFile,
  isSecondary,
  isUploading,
  onChoose,
}: FileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const label = hasFile ? UPLOAD_CARD.replace : UPLOAD_CARD.chooseFile;
  const look = hasFile
    ? ({ variant: "ghost", size: "sm", className: TEXT_ACTION_CLASS } as const)
    : ({ variant: isSecondary ? "secondary" : "primary" } as const);

  function handleChange({ target }: ChangeEvent<HTMLInputElement>): void {
    const file = target.files?.[0];
    if (file) onChoose(file);
    // Without this, choosing the same file again does nothing.
    target.value = "";
  }

  return (
    <>
      <Button
        {...look}
        loading={isUploading}
        aria-label={`${label}, ${documentName}`}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label={documentName}
        className="hidden"
        onChange={handleChange}
      />
    </>
  );
}
