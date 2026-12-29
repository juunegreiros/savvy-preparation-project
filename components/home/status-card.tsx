"use client";

import { ButtonLink, Card, StateMessage, StatusBadge } from "@toraline.tech/ui";
import Link from "next/link";

import { Moment } from "@/components/moment";
import { DOCUMENT_STATUS_LABELS, DOCUMENTS } from "@/lib/documents/constants";
import { getDocumentProblem } from "@/lib/documents/problem";
import { isRequiredDocument } from "@/lib/documents/rules";
import type { RequiredDocument } from "@/lib/documents/types";
import {
  DOCUMENT_UPDATES,
  getDocumentUrl,
  getStatusText,
  HOME,
  ONBOARDING_STATUS_LABELS,
} from "@/lib/onboarding/constants";
import { needsAction } from "@/lib/onboarding/status";
import type { LastUpdate, OnboardingState } from "@/lib/onboarding/types";

type StatusCardProps = {
  state: OnboardingState;
  submittedAt: string;
};

/** The status of the onboarding, what the advisor has to fix, and when something last happened. */
export function StatusCard({
  state: { status, documents, lastUpdate },
  submittedAt,
}: StatusCardProps) {
  const problems = documents.filter(isRequiredDocument).filter(needsAction);

  return (
    <Card variant="strong" className="flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading-section">{HOME.title}</h2>
        <div role="status" className="shrink-0">
          <StatusBadge label={ONBOARDING_STATUS_LABELS[status]} />
        </div>
      </div>
      <p className="text-body">{getStatusText(status, problems.length)}</p>
      {problems.length > 0 && (
        <ul className="flex flex-col gap-3">
          {problems.map((document) => (
            <li key={document.key}>
              <Problem document={document} />
            </li>
          ))}
        </ul>
      )}
      <dl className="grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[10rem_1fr] sm:gap-y-4">
        <dt className="text-secondary">{HOME.submitted}</dt>
        <dd className="max-sm:mb-2">
          <Moment at={submittedAt} />
        </dd>
        <dt className="text-secondary">{HOME.lastUpdate}</dt>
        <dd>{lastUpdate && <LastUpdateText lastUpdate={lastUpdate} />}</dd>
      </dl>
    </Card>
  );
}

function Problem({ document }: { document: RequiredDocument }) {
  const { key, name, status } = document;
  const { message, fix } = getDocumentProblem(document);

  return (
    <StateMessage
      kind="warning"
      announce={false}
      title={
        <span className="flex flex-wrap items-center gap-2">
          {name}
          <StatusBadge label={DOCUMENT_STATUS_LABELS[status]} />
        </span>
      }
      fix={fix}
      action={
        <ButtonLink
          linkComponent={Link}
          href={getDocumentUrl(key)}
          aria-label={`${HOME.fix} ${name}`}
        >
          {HOME.fix}
        </ButtonLink>
      }
    >
      {message}
    </StateMessage>
  );
}

function LastUpdateText({ lastUpdate: { at, document } }: { lastUpdate: LastUpdate }) {
  const event = document
    ? `${DOCUMENTS[document.type].name} ${DOCUMENT_UPDATES[document.status]}`
    : HOME.submitted;
  return (
    <>
      <Moment at={at} />. {event}
    </>
  );
}
