import { useMutation, useMutationState } from "@tanstack/react-query";

import { useShowSavedDocument } from "@/components/onboarding/use-onboarding";
import { sendForValidation } from "@/lib/documents/client";

/** Sends the current file of a document for validation. The card and the three dots share its state, so each one knows what the other one did. */
export function useSendForValidation(documentKey: string, fileId: string | undefined) {
  const showSavedDocument = useShowSavedDocument(documentKey);
  const mutationKey = ["send-for-validation", documentKey, fileId];
  const { mutate } = useMutation({
    mutationKey,
    mutationFn: () => sendForValidation(documentKey),
    onSuccess: showSavedDocument,
  });
  const lastStatus = useMutationState({
    filters: { mutationKey, exact: true },
    select: ({ state }) => state.status,
  }).at(-1);
  const isSending = lastStatus === "pending";

  return {
    /** A second press, before the answer, does nothing. */
    send: (onFailed?: () => void) => {
      if (!isSending) mutate(undefined, { onError: onFailed });
    },
    isSending,
    hasFailed: lastStatus === "error",
  };
}
