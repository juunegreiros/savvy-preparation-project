"use client";

import { Button, StateMessage } from "@toraline.tech/ui";

import { FileButton } from "@/components/documents/file-button";
import { useUpload } from "@/components/documents/use-upload";
import { DOCUMENT_DRAWER, DOCUMENTS, UPLOAD_CARD } from "@/lib/documents/constants";
import { getDocumentProblem } from "@/lib/documents/problem";
import type { DocumentState } from "@/lib/documents/types";
import { FORM_CARD } from "@/lib/forms/constants";
import { isForm } from "@/lib/forms/fields";

type FixMessageProps = {
  document: DocumentState;
  /** Opens the form, to read and sign it. */
  onRead: () => void;
};

/** What is wrong with a document, how to fix it, and the button that fixes it. */
export function FixMessage({ document: { type, issueCode }, onRead }: FixMessageProps) {
  const { message, fix } = getDocumentProblem(type, issueCode);

  if (isForm(type)) {
    return (
      <StateMessage
        kind="warning"
        title={message}
        action={<Button onClick={onRead}>{FORM_CARD.readAndSign}</Button>}
      >
        {fix}
      </StateMessage>
    );
  }
  return (
    <StateMessage
      kind="warning"
      title={message}
      fix={DOCUMENT_DRAWER.checkedAgain}
      action={<NewFile type={type} />}
    >
      {fix}
    </StateMessage>
  );
}

/** Uploads a new file. When it fails, it says why, and the rejected file stays. */
function NewFile({ type }: Pick<DocumentState, "type">) {
  const { upload, isUploading, problem, tryAgain } = useUpload(type);

  return (
    <div className="flex flex-col items-start gap-3">
      {problem && (
        <p role="alert" className="text-error text-sm">
          {problem}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {tryAgain && (
          <Button loading={isUploading} onClick={tryAgain}>
            {UPLOAD_CARD.tryAgain}
          </Button>
        )}
        <FileButton
          variant={tryAgain ? "secondary" : "primary"}
          label={DOCUMENT_DRAWER.uploadNewFile}
          documentName={DOCUMENTS[type].name}
          isUploading={isUploading}
          onChoose={upload}
        />
      </div>
    </div>
  );
}
