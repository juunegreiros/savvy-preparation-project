"use client";

import { Button } from "@toraline.tech/ui";

import { SEND } from "@/lib/documents/constants";
import type { DocumentLine } from "@/lib/documents/table";

import { useSendForValidation } from "./use-send-for-validation";

/** Sends the current file for validation. It waits while a new file is uploading. When it fails, the file stays, and the advisor can press again. */
export function SendButton({ line: { document, status, file } }: { line: DocumentLine }) {
  const { send, isSending, hasFailed } = useSendForValidation(document.key, file?.id);
  const isUploading = status === "uploading";

  return (
    <>
      {hasFailed && !isUploading && (
        <p role="alert" className="text-error text-sm">
          {SEND.failed}
        </p>
      )}
      <Button className="w-full" disabled={isUploading} loading={isSending} onClick={() => send()}>
        {SEND.label}
      </Button>
    </>
  );
}
