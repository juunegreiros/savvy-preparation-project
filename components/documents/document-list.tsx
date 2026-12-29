"use client";

import {
  Button,
  ButtonLink,
  Card,
  DocumentRow,
  Skeleton,
  SkeletonGroup,
  StateMessage,
  StatusBadge,
} from "@toraline.tech/ui";
import Link from "next/link";

import { OpenDocument } from "@/components/document-detail/open-document";
import { useOnboardingQuery } from "@/components/onboarding/use-onboarding";
import { useBrowserText } from "@/components/use-browser-text";
import { DOCUMENT_LIST, DOCUMENT_STATUS_LABELS, DOCUMENTS } from "@/lib/documents/constants";
import { getDocumentSummary } from "@/lib/documents/summary";
import type { DocumentState } from "@/lib/documents/types";
import { getDocumentUrl } from "@/lib/onboarding/constants";
import { STEPS } from "@/lib/onboarding/steps";
import type { OnboardingState } from "@/lib/onboarding/types";

/** Keeps the height of the line until the browser writes its text. */
const EMPTY_LINE = "\u00a0";

/** Every needed document, under its category, and the one that is open. When reading again fails, it says so and keeps the last documents that it knows. */
export function DocumentList({ initialState }: { initialState: OnboardingState | null }) {
  const { data: state, isError, refetch } = useOnboardingQuery(initialState);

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
          <Categories documents={state.documents} />
          <OpenDocument state={state} />
        </>
      )}
    </>
  );
}

function Categories({ documents }: { documents: DocumentState[] }) {
  const categories = STEPS.map(({ id, name }) => ({
    id,
    name,
    documents: documents.filter(({ type }) => DOCUMENTS[type].category === id),
  })).filter((category) => category.documents.length > 0);

  return categories.map(({ id, name, documents: categoryDocuments }) => (
    <section key={id} aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="heading-section">
        {name}
      </h2>
      <ul className="flex flex-col gap-3">
        {categoryDocuments.map((document) => (
          <Card key={document.type} as="li" variant="strong" className="p-0">
            <Row document={document} />
          </Card>
        ))}
      </ul>
    </section>
  ));
}

function Row({ document }: { document: DocumentState }) {
  const summary = useBrowserText(() => getDocumentSummary(document));
  const { name } = DOCUMENTS[document.type];

  return (
    <DocumentRow
      title={name}
      meta={summary || EMPTY_LINE}
      status={<StatusBadge label={DOCUMENT_STATUS_LABELS[document.status]} />}
      action={
        <ButtonLink
          linkComponent={Link}
          variant="secondary"
          size="sm"
          href={getDocumentUrl(document.type)}
          scroll={false}
          aria-label={`${DOCUMENT_LIST.open} ${name}`}
        >
          {DOCUMENT_LIST.open}
        </ButtonLink>
      }
    />
  );
}

/** The gray shape of the list, while it loads. */
export function DocumentListSkeleton() {
  return (
    <SkeletonGroup label={DOCUMENT_LIST.loading}>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-18 w-full rounded-xl" />
        <Skeleton className="mt-3 h-6 w-60" />
        <Skeleton className="h-18 w-full rounded-xl" />
      </div>
    </SkeletonGroup>
  );
}
