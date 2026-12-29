"use client";

import { ActionMenu } from "@toraline.tech/ui";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { FileInput } from "@/components/documents/file-input";
import { EyeIcon, SendIcon, TrashIcon, UploadIcon } from "@/components/icons";
import {
  DELETE_DOCUMENT,
  DOCUMENT_DETAILS,
  DOCUMENT_TABLE,
  REMOVE_REFUSALS,
  SEND,
  STATUS_HINTS,
} from "@/lib/documents/constants";
import { getDeleteRefusal } from "@/lib/documents/rules";
import type { DocumentLine } from "@/lib/documents/table";
import { isForm } from "@/lib/forms/fields";
import { getDocumentUrl } from "@/lib/onboarding/constants";

import { DeleteDocument } from "./delete-document";
import { useSendForValidation } from "./use-send-for-validation";
import type { Uploads } from "./use-uploads";

type DocumentActionsProps = {
  line: DocumentLine;
  uploads: Uploads;
};

const RedTrashIcon: typeof TrashIcon = (props) => (
  <TrashIcon {...props} className={`${props.className ?? ""} text-error!`} />
);

/** Returns why a document can't take a new file now, or undefined when it can. */
function getUploadRefusal({ document, status }: DocumentLine): string | undefined {
  if (isForm(document.type)) return DOCUMENT_TABLE.signInTheApp;
  return status === "uploading" ? STATUS_HINTS.uploading : undefined;
}

/** Returns why a document can't be deleted now, or null when it can. */
function getDeleteRefusalOfLine({ document, status }: DocumentLine): string | null {
  const refusal = getDeleteRefusal(document);
  return refusal ?? (status === "uploading" ? REMOVE_REFUSALS.uploading : null);
}

/** The three dots of a document, with everything the advisor can do with it. */
export function DocumentActions({ line, uploads }: DocumentActionsProps) {
  const { push } = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { key, name } = line.document;
  const { send } = useSendForValidation(key, line.file?.id);
  const uploadRefusal = getUploadRefusal(line);
  const deleteRefusal = getDeleteRefusalOfLine(line);
  const isSaved = line.upload?.newDocument === undefined;
  const canSend = line.status === "uploaded";

  const openDetails = () => push(getDocumentUrl(key), { scroll: false });

  async function upload(file: File): Promise<void> {
    const isSent = await uploads.upload(key, file);
    // The details say what is wrong with the file.
    if (!isSent) openDetails();
  }

  return (
    <>
      <ActionMenu
        aria-label={DOCUMENT_TABLE.getActionsLabel(name)}
        items={[
          {
            key: "details",
            label: DOCUMENT_TABLE.seeDetails,
            icon: EyeIcon,
            onSelect: openDetails,
          },
          {
            key: "upload",
            label: DOCUMENT_DETAILS.uploadNewFile,
            icon: UploadIcon,
            disabled: uploadRefusal !== undefined,
            hint: uploadRefusal,
            onSelect: () => inputRef.current?.click(),
          },
          {
            key: "send",
            label: SEND.label,
            icon: SendIcon,
            disabled: !canSend,
            hint: canSend ? undefined : SEND.nothingToSend,
            // The details say that it failed.
            onSelect: () => send(openDetails),
          },
          {
            key: "delete",
            label: deleteRefusal ? (
              DELETE_DOCUMENT.label
            ) : (
              <span className="text-error">{DELETE_DOCUMENT.label}</span>
            ),
            icon: deleteRefusal ? TrashIcon : RedTrashIcon,
            disabled: deleteRefusal !== null,
            hint: deleteRefusal ?? undefined,
            // The server doesn't have a document whose first upload failed, so there is nothing to confirm.
            onSelect: () => (isSaved ? setIsDeleting(true) : uploads.forget(key)),
          },
        ]}
      />
      {isDeleting && (
        <DeleteDocument document={line.document} onClose={() => setIsDeleting(false)} />
      )}
      <FileInput ref={inputRef} documentName={name} onChoose={upload} />
    </>
  );
}
