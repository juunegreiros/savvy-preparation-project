"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

const ONE_MINUTE_IN_MILLISECONDS = 60_000;

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      // "always": with no connection a request fails at once, so the page can say it. The default waits in silence.
      queries: { networkMode: "always", staleTime: ONE_MINUTE_IN_MILLISECONDS },
      mutations: { networkMode: "always" },
    },
  });
}

/** What the whole app needs around it: the browser's copy of the server's data. */
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
