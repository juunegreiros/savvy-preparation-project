"use client";

import { Button } from "@toraline.tech/ui";

import { FileButton } from "@/components/documents/file-button";
import { useUpload } from "@/components/documents/use-upload";
import { DOCUMENT_DETAILS, UPLOAD_CARD } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";

/** Uploads a new file. When it fails, it says why, and the file before it stays. */
export function NewFile({ document: { type, name } }: { document: DocumentState }) {
  const { upload, isUploading, problem, tryAgain } = useUpload(type);

  return (
    <>
      {problem && (
        <p role="alert" className="text-error text-sm">
          {problem}
        </p>
      )}
      {tryAgain && (
        <Button className="w-full" loading={isUploading} onClick={tryAgain}>
          {UPLOAD_CARD.tryAgain}
        </Button>
      )}
      <FileButton
        className="w-full"
        variant={tryAgain ? "secondary" : "primary"}
        label={DOCUMENT_DETAILS.uploadNewFile}
        documentName={name}
        isUploading={isUploading}
        onChoose={upload}
      />
    </>
  );
}
