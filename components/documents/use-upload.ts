import { useMutation } from "@tanstack/react-query";

import { useShowSavedDocument } from "@/components/onboarding/use-onboarding";
import { uploadDocument } from "@/lib/documents/client";
import { UPLOAD_CARD, UPLOAD_FIELD, type DocumentType } from "@/lib/documents/constants";
import { RefusedValuesError } from "@/lib/onboarding/client";

function getProblem(error: Error | null): string | null {
  if (!error) return null;
  const fileProblem = error instanceof RefusedValuesError ? error.fields[UPLOAD_FIELD] : undefined;
  return fileProblem ?? UPLOAD_CARD.failed;
}

/** Uploads the file of one document. */
export function useUpload(type: DocumentType) {
  const showSavedDocument = useShowSavedDocument(type);
  const { mutate, variables, error, isPending } = useMutation({
    mutationFn: (file: File) => uploadDocument(type, file),
    onSuccess: showSavedDocument,
  });
  // A file that breaks a rule would be refused again.
  const canTryAgain = error !== null && !(error instanceof RefusedValuesError);

  return {
    upload: (file: File) => mutate(file),
    isUploading: isPending,
    /** Why the last upload didn't work, or null. */
    problem: getProblem(error),
    /** Sends the same file again. It is null when that can't help. */
    tryAgain: canTryAgain && variables ? () => mutate(variables) : null,
  };
}
