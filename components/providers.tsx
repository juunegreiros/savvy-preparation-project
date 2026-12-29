"use client";

import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { API_ERROR, type ApiErrorCode } from "@/lib/api/constants";
import { RefusedSaveError } from "@/lib/onboarding/client";
import { ONBOARDING_KEYS } from "@/lib/onboarding/constants";

/** Another tab changed the onboarding first, so this page shows an old state. */
const OLD_STATE_ERRORS: ApiErrorCode[] = [
  API_ERROR.alreadySubmitted,
  API_ERROR.alreadySigned,
  API_ERROR.fileNotRemovable,
  API_ERROR.nothingToSend,
  API_ERROR.documentNotDeletable,
  API_ERROR.checkRunning,
];

const ONE_MINUTE_IN_MILLISECONDS = 60_000;

function createQueryClient(): QueryClient {
  const queryClient = new QueryClient({
    mutationCache: new MutationCache({
      onError: (error) => {
        // With the new state, the page shows what is true now. After a submit, an open step goes to Home.
        if (error instanceof RefusedSaveError && OLD_STATE_ERRORS.includes(error.code)) {
          queryClient.invalidateQueries({ queryKey: ONBOARDING_KEYS.all });
        }
      },
    }),
    defaultOptions: {
      // "always": with no connection a request fails at once, so the page can say it. The default waits in silence.
      queries: { networkMode: "always", staleTime: ONE_MINUTE_IN_MILLISECONDS },
      mutations: { networkMode: "always" },
    },
  });
  return queryClient;
}

/** What the whole app needs around it: the browser's copy of the server's data. */
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
