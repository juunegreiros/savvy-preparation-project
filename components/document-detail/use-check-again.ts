import { useMutation } from "@tanstack/react-query";

import { useShowSavedDocument } from "@/components/onboarding/use-onboarding";
import { restartCheck } from "@/lib/documents/client";
import type { DocumentType } from "@/lib/documents/constants";

/** Starts the check of one document again. */
export function useCheckAgain(type: DocumentType) {
  const showSavedDocument = useShowSavedDocument(type);
  return useMutation({ mutationFn: restartCheck, onSuccess: showSavedDocument });
}
