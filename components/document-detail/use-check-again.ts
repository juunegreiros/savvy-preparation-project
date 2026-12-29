import { useMutation } from "@tanstack/react-query";

import { useShowSavedDocument } from "@/components/onboarding/use-onboarding";
import { restartCheck } from "@/lib/documents/client";

/** Starts the check of one document again. */
export function useCheckAgain(key: string) {
  const showSavedDocument = useShowSavedDocument(key);
  return useMutation({ mutationFn: restartCheck, onSuccess: showSavedDocument });
}
