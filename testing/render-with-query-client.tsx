import { render } from "@testing-library/react";
import type { ReactElement } from "react";

import { Providers } from "@/components/providers";

/** Renders a component that reads or saves data. Each call has its own empty cache. */
export function renderWithQueryClient(element: ReactElement) {
  return render(element, { wrapper: Providers });
}
