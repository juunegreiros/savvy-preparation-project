import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createOnboarding,
  fetchOnboarding,
  submitOnboarding,
  updateOnboarding,
  type SaveInput,
} from "@/lib/onboarding/client";
import { ONBOARDING_KEYS } from "@/lib/onboarding/constants";
import { replaceDocument } from "@/lib/onboarding/rules";
import type { OnboardingState } from "@/lib/onboarding/types";

const CHECK_AGAIN_MILLISECONDS = 1000;

/** Reads the onboarding. The first copy comes with the page, from the server. While a document is being checked, it reads again every second. */
export function useOnboardingQuery(initialState: OnboardingState | null) {
  return useQuery({
    queryKey: ONBOARDING_KEYS.all,
    queryFn: fetchOnboarding,
    initialData: initialState,
    refetchInterval: ({ state: { data } }) =>
      data?.documents.some(({ status }) => status === "checking") ? CHECK_AGAIN_MILLISECONDS : false,
  });
}

/** Returns only the state of the onboarding. */
export function useOnboarding(initialState: OnboardingState | null): OnboardingState | null {
  return useOnboardingQuery(initialState).data;
}

/** Returns the function that changes the browser's copy of the onboarding. */
function useChangeSavedState() {
  const queryClient = useQueryClient();
  return async (change: (current: OnboardingState | null | undefined) => OnboardingState) => {
    // A read that started before the save has the old state, and it can end after the save.
    await queryClient.cancelQueries({ queryKey: ONBOARDING_KEYS.all });
    queryClient.setQueryData<OnboardingState | null>(ONBOARDING_KEYS.all, change);
  };
}

/** Returns the function that shows one saved document, by its key. Two documents can be saved at the same time, so the answer about one never changes the other. */
export function useShowSavedDocuments(): (key: string, answer: OnboardingState) => Promise<void> {
  const queryClient = useQueryClient();
  const changeSavedState = useChangeSavedState();
  return async (key, answer) => {
    await changeSavedState((current) => {
      const saved = answer.documents.find((document) => document.key === key);
      return current && saved ? replaceDocument(current, saved) : answer;
    });
    // After the submit, the document also changes the status of the onboarding, which only the server works out.
    if (answer.submittedAt) queryClient.invalidateQueries({ queryKey: ONBOARDING_KEYS.all });
  };
}

/** Returns the function that shows one document after it was saved. */
export function useShowSavedDocument(key: string): (answer: OnboardingState) => Promise<void> {
  const showSavedDocument = useShowSavedDocuments();
  return (answer) => showSavedDocument(key, answer);
}

/** Returns the function that takes a deleted document away. Only an added document can be deleted, so the rest of the onboarding stays the same. */
export function useHideDeletedDocument(key: string): (answer: OnboardingState) => Promise<void> {
  const changeSavedState = useChangeSavedState();
  return (answer) =>
    changeSavedState((current) => {
      if (!current) return answer;
      return { ...current, documents: current.documents.filter((document) => document.key !== key) };
    });
}

/** Saves a part of the onboarding. The first save creates it. The answer is the whole new state, so there is no need to read it again. */
export function useSaveOnboarding() {
  const queryClient = useQueryClient();
  const changeSavedState = useChangeSavedState();
  const getSaved = () => queryClient.getQueryData<OnboardingState | null>(ONBOARDING_KEYS.all);

  return useMutation({
    mutationFn: (input: SaveInput) =>
      getSaved() ? updateOnboarding(input) : createOnboarding(input),
    onMutate: () => ({ documentsBefore: getSaved()?.documents }),
    onSuccess: async (state, _input, { documentsBefore }) => {
      const hasDocumentChanged = getSaved()?.documents !== documentsBefore;
      await changeSavedState(() => state);
      // A document was saved meanwhile, and this answer may not have it.
      if (hasDocumentChanged) queryClient.invalidateQueries({ queryKey: ONBOARDING_KEYS.all });
    },
  });
}

/** Submits the onboarding. After an error it reads the state again: a submit can be saved and its answer lost on the way. */
export function useSubmitOnboarding() {
  const queryClient = useQueryClient();
  const changeSavedState = useChangeSavedState();

  return useMutation({
    mutationFn: submitOnboarding,
    onSuccess: (state) => changeSavedState(() => state),
    onError: () => {
      // Not awaited: with no connection the read tries for seconds, and the message must show at once.
      queryClient.invalidateQueries({ queryKey: ONBOARDING_KEYS.all });
    },
  });
}
