import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createOnboarding,
  fetchOnboarding,
  updateOnboarding,
  type SaveInput,
} from "@/lib/onboarding/client";
import { ONBOARDING_KEYS } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";

/** Reads the onboarding. The first copy comes with the page, from the server. */
export function useOnboarding(initialState: OnboardingState | null): OnboardingState | null {
  const { data } = useQuery({
    queryKey: ONBOARDING_KEYS.all,
    queryFn: fetchOnboarding,
    initialData: initialState,
  });
  return data;
}

/** Returns the function that shows a saved state in the whole app. The answer of every save is the whole new state, so there is no need to read it again. */
export function useShowSavedState(): (state: OnboardingState) => void {
  const queryClient = useQueryClient();
  return (state) => queryClient.setQueryData(ONBOARDING_KEYS.all, state);
}

/** Saves a part of the onboarding. The first save creates it. */
export function useSaveOnboarding() {
  const queryClient = useQueryClient();
  const showSavedState = useShowSavedState();

  return useMutation({
    mutationFn: (input: SaveInput) => {
      const saved = queryClient.getQueryData<OnboardingState | null>(ONBOARDING_KEYS.all);
      return saved ? updateOnboarding(input) : createOnboarding(input);
    },
    onSuccess: showSavedState,
  });
}
