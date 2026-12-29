"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { getDocumentLine } from "@/lib/documents/table";
import { OPEN_DOCUMENT_PARAMETER, PAGES } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DocumentModal } from "./document-modal";

/** The document that the address names. With no name, or a document that isn't needed, nothing is open. */
export function OpenDocument({ state }: { state: OnboardingState }) {
  const { replace } = useRouter();
  const openKey = useSearchParams().get(OPEN_DOCUMENT_PARAMETER);
  const document = state.documents.find(({ key }) => key === openKey);
  if (!document) return null;

  return (
    <DocumentModal
      // Another document starts with no message of the one before.
      key={document.key}
      state={state}
      line={getDocumentLine(document)}
      onClose={() => replace(PAGES.documents, { scroll: false })}
    />
  );
}
