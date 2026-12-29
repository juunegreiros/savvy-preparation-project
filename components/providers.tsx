"use client";

import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { API_ERROR } from "@/lib/api/constants";
import { RefusedSaveError } from "@/lib/onboarding/client";
import { ONBOARDING_KEYS } from "@/lib/onboarding/constants";

const ONE_MINUTE_IN_MILLISECONDS = 60_000;

function createQueryClient(): QueryClient {
  const queryClient = new QueryClient({
    mutationCache: new MutationCache({
      onError: (error) => {
        // Another tab submitted. With the new state, the open step goes to Home.
        if (error instanceof RefusedSaveError && error.code === API_ERROR.alreadySubmitted) {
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
