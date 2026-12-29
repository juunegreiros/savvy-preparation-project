import type { Metadata } from "next";
import { Suspense } from "react";

import {
  DocumentManager,
  DocumentManagerSkeleton,
} from "@/components/document-manager/document-manager";
import { NAVIGATION, PAGES } from "@/lib/onboarding/constants";
import { openPage } from "@/lib/onboarding/gate";

export const metadata: Metadata = { title: NAVIGATION.documents };

/** Document Manager: the documents after the submit. */
export default function DocumentsPage() {
  return (
    <div className="mx-auto flex max-w-280 flex-col gap-6">
      <Suspense fallback={<DocumentManagerSkeleton />}>
        <SavedDocuments />
      </Suspense>
    </div>
  );
}

async function SavedDocuments() {
  return <DocumentManager initialState={await openPage(PAGES.documents)} />;
}
