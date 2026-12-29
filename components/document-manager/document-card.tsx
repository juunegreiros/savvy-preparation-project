"use client";

import { Button } from "@toraline.tech/ui";

import { getCardMessage } from "@/lib/documents/card";
import type { DocumentLine } from "@/lib/documents/table";
import { FORM_CARD } from "@/lib/forms/constants";
import { isForm } from "@/lib/forms/fields";
import { needsAction } from "@/lib/onboarding/status";
import type { OnboardingState } from "@/lib/onboarding/types";

import { EarlierFiles } from "./earlier-files";
import { CurrentFileLine } from "./file-line";
import { NewFile } from "./new-file";
import { StatusMessage } from "./status-message";
import { ValidateAgain } from "./validate-again";
import { YourDetails } from "./your-details";

type DocumentCardProps = {
  state: OnboardingState;
  line: DocumentLine;
  /** Opens the form of the document, to read and sign it. */
  onReadForm: () => void;
};

/** What to do about a document, its current file, and the files before it. */
export function DocumentCard({ state, line, onReadForm }: DocumentCardProps) {
  const { document, file } = line;
  const message = getCardMessage(line);

  return (
    <div className="flex flex-col gap-4">
      {message && <StatusMessage message={message} />}
      {document.issueCode === "mismatch" && <YourDetails state={state} type={document.type} />}
      {file && <CurrentFileLine file={file} />}
      <MainAction line={line} onReadForm={onReadForm} />
      <EarlierFiles files={document.history.slice(1)} />
    </div>
  );
}

/** The button with the next step of the advisor. */
function MainAction({ line: { document, file }, onReadForm }: Omit<DocumentCardProps, "state">) {
  if (document.canCheckAgain && file) {
    return <ValidateAgain documentKey={document.key} fileId={file.id} />;
  }
  if (!needsAction(document)) return null;
  return isForm(document.type) ? (
    <Button className="w-full" onClick={onReadForm}>
      {FORM_CARD.readAndSign}
    </Button>
  ) : (
    <NewFile document={document} />
  );
}
