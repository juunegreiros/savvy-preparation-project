"use client";

import { Button, StateMessage } from "@toraline.tech/ui";

import type { DocumentType } from "@/lib/documents/constants";
import { SLOW_CHECK } from "@/lib/verification/constants";

import { useCheckAgain } from "./use-check-again";

type SlowCheckMessageProps = {
  type: DocumentType;
  documentId: string;
};

/** Says that a check takes too long, with the button that starts it again. */
export function SlowCheckMessage({ type, documentId }: SlowCheckMessageProps) {
  const { mutate, isPending, isError } = useCheckAgain(type);

  return (
    <StateMessage
      kind="warning"
      title={SLOW_CHECK.title}
      action={
        <div className="flex flex-col items-start gap-3">
          {isError && (
            <p role="alert" className="text-error text-sm">
              {SLOW_CHECK.failed}
            </p>
          )}
          <Button loading={isPending} onClick={() => mutate(documentId)}>
            {SLOW_CHECK.checkAgain}
          </Button>
        </div>
      }
    >
      {SLOW_CHECK.description}
    </StateMessage>
  );
}
