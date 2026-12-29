import type { ReactNode } from "react";

import { DOCUMENT_LIST } from "@/lib/documents/constants";
import { NAVIGATION } from "@/lib/onboarding/constants";

/** The title of the page, and its button at the right. On a phone, the button is under the text. */
export function DocumentManagerHeader({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="page-title">{NAVIGATION.documents}</h1>
        <p className="text-secondary text-sm">{DOCUMENT_LIST.intro}</p>
      </div>
      {children}
    </div>
  );
}
