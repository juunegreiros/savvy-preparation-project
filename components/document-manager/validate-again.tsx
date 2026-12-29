"use client";

import { Button } from "@toraline.tech/ui";

import { useCheckAgain } from "@/components/document-detail/use-check-again";
import { SLOW_CHECK } from "@/lib/verification/constants";

type ValidateAgainProps = {
  documentKey: string;
  fileId: string;
};

/** The button that starts a slow validation again. */
export function ValidateAgain({ documentKey, fileId }: ValidateAgainProps) {
  const { mutate, isPending, isError } = useCheckAgain(documentKey);

  return (
    <>
      {isError && (
        <p role="alert" className="text-error text-sm">
          {SLOW_CHECK.failed}
        </p>
      )}
      <Button
        variant="secondary"
        className="w-full"
        loading={isPending}
        onClick={() => mutate(fileId)}
      >
        {SLOW_CHECK.checkAgain}
      </Button>
    </>
  );
}
