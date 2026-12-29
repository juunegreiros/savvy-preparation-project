"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { OPEN_DOCUMENT_PARAMETER, PAGES } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DocumentDrawer } from "./document-drawer";

/** The drawer of the document that the address names. With no name, or a document that isn't needed, there is no drawer. */
export function OpenDocument({ state }: { state: OnboardingState }) {
  const { replace } = useRouter();
  const openType = useSearchParams().get(OPEN_DOCUMENT_PARAMETER);
  const document = state.documents.find(({ type }) => type === openType);
  if (!document) return null;

  return (
    <DocumentDrawer
      // Another document starts with no message of the one before.
      key={document.type}
      state={state}
      document={document}
      onClose={() => replace(PAGES.documents, { scroll: false })}
    />
  );
}
