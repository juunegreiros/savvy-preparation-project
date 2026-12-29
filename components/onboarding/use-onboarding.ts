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

/** Saves a part of the onboarding. The first save creates it. */
export function useSaveOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SaveInput) => {
      const saved = queryClient.getQueryData<OnboardingState | null>(ONBOARDING_KEYS.all);
      return saved ? updateOnboarding(input) : createOnboarding(input);
    },
    // The answer of a save is the whole new state, so there is no need to read it again.
    onSuccess: (state) => queryClient.setQueryData(ONBOARDING_KEYS.all, state),
  });
}
