"use client";

import { Card, isPlainClick, StatusBadge } from "@toraline.tech/ui";
import Link from "next/link";
import type { ReactNode } from "react";

import { DOCUMENT_STATUS_LABELS, DOCUMENTS } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";
import { MISSING_TEXTS, REVIEW } from "@/lib/onboarding/constants";
import { getStep, STEPS, type Step, type StepId } from "@/lib/onboarding/steps";
import type { MissingItem, OnboardingState } from "@/lib/onboarding/types";

type OpenStep = (stepId: StepId) => void;

/** What is missing before the submit. Each thing is a link to the step where the advisor can solve it. */
export function MissingList({ missing, onOpen }: { missing: MissingItem[]; onOpen: OpenStep }) {
  if (missing.length === 0) return null;

  return (
    <section className="border-strong bg-muted flex flex-col gap-2 rounded-lg border px-5 py-4">
      <h2 className="label-lg">{REVIEW.getMissingTitle(missing.length)}</h2>
      <ul className="text-body flex list-disc flex-col gap-1.5 pl-5 text-sm">
        {missing.map(({ step, name }) => (
          <li key={name}>
            <OpenStepLink stepId={step} onOpen={onOpen}>
              {MISSING_TEXTS[name]}
            </OpenStepLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

type ReviewListProps = {
  state: OnboardingState;
  onOpen: OpenStep;
};

/** Every step with what is missing in it, and every needed document with its own status. */
export function ReviewList({ state: { completeSteps, missing, documents }, onOpen }: ReviewListProps) {
  const steps = STEPS.filter(({ id }) => id !== "review");

  return (
    <Card variant="strong" className="px-6 py-1">
      <ul>
        {steps.map((step) => (
          <li key={step.id}>
            <StepRow
              step={step}
              isComplete={completeSteps.includes(step.id)}
              missingCount={missing.filter((item) => item.step === step.id).length}
              onOpen={onOpen}
            />
            {step.id === "documents" && <DocumentRows documents={documents} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}

type StepRowProps = {
  step: Step;
  isComplete: boolean;
  missingCount: number;
  onOpen: OpenStep;
};

function StepRow({ step, isComplete, missingCount, onOpen }: StepRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-4">
      <h2 className="font-medium">
        <OpenStepLink stepId={step.id} onOpen={onOpen}>
          {step.name}
        </OpenStepLink>
      </h2>
      {isComplete ? (
        <p className="text-success shrink-0 text-sm font-medium">
          <span aria-hidden="true">✓ </span>
          {REVIEW.complete}
        </p>
      ) : (
        <p className="shrink-0 text-sm font-medium">{REVIEW.getMissingCount(missingCount)}</p>
      )}
    </div>
  );
}

function DocumentRows({ documents }: { documents: DocumentState[] }) {
  return (
    <ul className="flex flex-col gap-2.5 pb-4 pl-4">
      {documents.map(({ type, status }) => (
        <li key={type} className="flex items-center justify-between gap-3">
          <span className="text-body text-sm">{DOCUMENTS[type].name}</span>
          <StatusBadge className="shrink-0" label={DOCUMENT_STATUS_LABELS[status]} />
        </li>
      ))}
    </ul>
  );
}

type OpenStepLinkProps = {
  stepId: StepId;
  onOpen: OpenStep;
  children: ReactNode;
};

/** A link to a step. A normal click first saves where the advisor stopped, as in the stepper. */
function OpenStepLink({ stepId, onOpen, children }: OpenStepLinkProps) {
  return (
    <Link
      href={getStep(stepId).url}
      className="focus-visible:outline-focus rounded-xs underline underline-offset-4 focus-visible:outline-2"
      onClick={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        onOpen(stepId);
      }}
    >
      {children}
    </Link>
  );
}
