import type { Metadata } from "next";
import { Suspense } from "react";

import {
  DocumentManager,
  DocumentManagerSkeleton,
} from "@/components/document-manager/document-manager";
import { DOCUMENT_LIST } from "@/lib/documents/constants";
import { NAVIGATION, PAGES } from "@/lib/onboarding/constants";
import { openPage } from "@/lib/onboarding/gate";

export const metadata: Metadata = { title: NAVIGATION.documents };

/** Document Manager: the documents after the submit. */
export default function DocumentsPage() {
  return (
    <div className="mx-auto flex max-w-280 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="page-title">{NAVIGATION.documents}</h1>
        <p className="text-secondary text-sm">{DOCUMENT_LIST.intro}</p>
      </div>
      <Suspense fallback={<DocumentManagerSkeleton />}>
        <SavedDocuments />
      </Suspense>
    </div>
  );
}

async function SavedDocuments() {
  return <DocumentManager initialState={await openPage(PAGES.documents)} />;
}
