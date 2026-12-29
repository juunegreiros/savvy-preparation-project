import { useMutation } from "@tanstack/react-query";

import { useShowSavedDocument } from "@/components/onboarding/use-onboarding";
import { removeFile } from "@/lib/documents/client";

/** Removes a file that was not sent for validation. */
export function useRemoveFile(documentKey: string) {
  const showSavedDocument = useShowSavedDocument(documentKey);
  const { mutate, isPending, isError } = useMutation({
    mutationFn: removeFile,
    onSuccess: showSavedDocument,
  });

  return {
    /** A second press, before the answer, does nothing. */
    remove: (fileId: string) => {
      if (!isPending) mutate(fileId);
    },
    hasFailed: isError,
  };
}
