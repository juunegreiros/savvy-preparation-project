"use client";

import { Button } from "@toraline.tech/ui";

import { FileButton } from "@/components/documents/file-button";
import { getCardMessage } from "@/lib/documents/card";
import { DOCUMENT_DETAILS, UPLOAD } from "@/lib/documents/constants";
import type { DocumentLine } from "@/lib/documents/table";
import { FORM_CARD } from "@/lib/forms/constants";
import { isForm } from "@/lib/forms/fields";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DropArea } from "./drop-area";
import { EarlierFiles } from "./earlier-files";
import { CurrentFileLine } from "./file-line";
import { SendButton } from "./send-button";
import { StatusMessage } from "./status-message";
import { UploadProgress } from "./upload-progress";
import type { Uploads } from "./use-uploads";
import { ValidateAgain } from "./validate-again";
import { YourDetails } from "./your-details";

type DocumentCardProps = {
  state: OnboardingState;
  line: DocumentLine;
  uploads: Uploads;
  /** Opens the form of the document, to read and sign it. */
  onReadForm: () => void;
};

/** What to do about a document, its current file, and the files before it. While a new file is not saved, the current one stays under it. */
export function DocumentCard({ state, line, uploads, onReadForm }: DocumentCardProps) {
  const { document, status, file, upload } = line;
  const { key, type, issueCode, history } = document;
  const message = getCardMessage(line);
  const fileProblem = uploads.problems[key];
  const isMismatch = status === "needs_fix" && issueCode === "mismatch";

  return (
    <div className="flex flex-col gap-4">
      {fileProblem && <StatusMessage message={fileProblem} />}
      {message && <StatusMessage message={message} />}
      {isMismatch && <YourDetails state={state} type={type} />}
      {upload && <UploadProgress upload={upload} onRemove={() => uploads.forget(key)} />}
      {file && <CurrentFileLine documentKey={key} file={file} />}
      <MainAction line={line} uploads={uploads} onReadForm={onReadForm} />
      <EarlierFiles files={history.slice(1)} />
    </div>
  );
}

/** The button with the next step of the advisor. */
function MainAction({ line, uploads, onReadForm }: Omit<DocumentCardProps, "state">) {
  const { status, file } = line;
  const { key, name, type, canCheckAgain } = line.document;
  const upload = (chosen: File) => uploads.upload(key, chosen);

  if (isForm(type)) {
    if (status === "signed") return null;
    return (
      <Button className="w-full" onClick={onReadForm}>
        {FORM_CARD.readAndSign}
      </Button>
    );
  }
  if (status === "uploading" || status === "uploaded") return <SendButton line={line} />;
  if (status === "needed") return <DropArea documentName={name} onChoose={upload} />;
  if (status === "upload_failed") {
    return (
      <Button className="w-full" onClick={() => uploads.tryAgain(key)}>
        {UPLOAD.tryAgain}
      </Button>
    );
  }
  if (canCheckAgain && file) return <ValidateAgain documentKey={key} fileId={file.id} />;

  return (
    <FileButton
      className="w-full"
      variant={status === "needs_fix" ? "primary" : "secondary"}
      label={DOCUMENT_DETAILS.uploadNewFile}
      documentName={name}
      isUploading={false}
      onChoose={upload}
    />
  );
}
