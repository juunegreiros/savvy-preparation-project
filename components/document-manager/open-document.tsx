"use client";

import { useRouter, useSearchParams } from "next/navigation";

import type { DocumentLine } from "@/lib/documents/table";
import { OPEN_DOCUMENT_PARAMETER, PAGES } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DocumentModal } from "./document-modal";
import type { Uploads } from "./use-uploads";

type OpenDocumentProps = {
  state: OnboardingState;
  lines: DocumentLine[];
  uploads: Uploads;
};

/** The document that the address names. With no name, or a document that isn't needed, nothing is open. */
export function OpenDocument({ state, lines, uploads }: OpenDocumentProps) {
  const { replace } = useRouter();
  const openKey = useSearchParams().get(OPEN_DOCUMENT_PARAMETER);
  const line = lines.find(({ document }) => document.key === openKey);
  if (!line) return null;
  const { key } = line.document;

  function close(): void {
    uploads.forgetProblem(key);
    replace(PAGES.documents, { scroll: false });
  }

  return (
    <DocumentModal
      // Another document starts with no message of the one before.
      key={key}
      state={state}
      line={line}
      uploads={uploads}
      onClose={close}
    />
  );
}
