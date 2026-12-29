"use client";

import { Button, Skeleton, SkeletonGroup, StateMessage } from "@toraline.tech/ui";

import { useOnboardingQuery } from "@/components/onboarding/use-onboarding";
import { DOCUMENT_LIST, EMPTY_FILTER_TEXTS } from "@/lib/documents/constants";
import { getDocumentLine } from "@/lib/documents/table";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DocumentPhoneList } from "./document-phone-list";
import { DocumentTable } from "./document-table";
import { OpenDocument } from "./open-document";
import { StatusFilter } from "./status-filter";
import { useDocumentTable } from "./use-document-table";
import { useUploads, type Uploads } from "./use-uploads";

/** Every document of the advisor, and the one that is open. When reading again fails, it says so and keeps the last documents that it knows. */
export function DocumentManager({ initialState }: { initialState: OnboardingState | null }) {
  const { data: state, isError, refetch } = useOnboardingQuery(initialState);
  const uploads = useUploads();

  return (
    <>
      {isError && (
        <StateMessage
          kind="error"
          title={DOCUMENT_LIST.loadFailed}
          action={<Button onClick={() => refetch()}>{DOCUMENT_LIST.tryAgain}</Button>}
        >
          {DOCUMENT_LIST.filesAreSafe}
        </StateMessage>
      )}
      {state && (
        <>
          <Documents state={state} uploads={uploads} />
          <OpenDocument state={state} uploads={uploads} />
        </>
      )}
    </>
  );
}

type DocumentsProps = { state: OnboardingState; uploads: Uploads };

function Documents({ state: { documents, details }, uploads }: DocumentsProps) {
  const table = useDocumentTable(
    documents.map((document) => getDocumentLine(document, uploads.running[document.key])),
  );
  const emptyText = EMPTY_FILTER_TEXTS[table.filter];

  return (
    <>
      <StatusFilter filter={table.filter} counts={table.counts} onChange={table.setFilter} />
      <div className="max-md:hidden">
        <DocumentTable
          lines={table.visibleLines}
          details={details}
          sort={table.sort}
          onSort={table.sortBy}
          uploads={uploads}
          emptyText={emptyText}
        />
      </div>
      <div className="md:hidden">
        <DocumentPhoneList lines={table.visibleLines} uploads={uploads} emptyText={emptyText} />
      </div>
    </>
  );
}

/** The gray shape of the page, while it loads. */
export function DocumentManagerSkeleton() {
  return (
    <SkeletonGroup label={DOCUMENT_LIST.loading}>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-80 max-w-full rounded-full" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </SkeletonGroup>
  );
}
