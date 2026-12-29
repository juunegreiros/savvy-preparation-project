import { Suspense } from "react";

import { DocumentList, DocumentListSkeleton } from "@/components/documents/document-list";
import { NAVIGATION, PAGES } from "@/lib/onboarding/constants";
import { openPage } from "@/lib/onboarding/gate";

/** The documents after the submit. */
export default function DocumentsPage() {
  return (
    <>
      <h1 className="page-title">{NAVIGATION.documents}</h1>
      <Suspense fallback={<DocumentListSkeleton />}>
        <SavedDocuments />
      </Suspense>
    </>
  );
}

async function SavedDocuments() {
  return <DocumentList initialState={await openPage(PAGES.documents)} />;
}
