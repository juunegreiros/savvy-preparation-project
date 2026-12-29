"use client";

import { Button } from "@toraline.tech/ui";
import { useState } from "react";

import { EditDetailsModal } from "@/components/document-detail/edit-details-modal";
import { DOCUMENT_DETAILS, type DocumentType } from "@/lib/documents/constants";
import { getDocumentDetails } from "@/lib/documents/details";
import type { OnboardingState } from "@/lib/onboarding/types";

type YourDetailsProps = {
  state: OnboardingState;
  type: DocumentType;
};

/** What the advisor typed about a document, to compare with it, and the button that corrects it. */
export function YourDetails({ state, type }: YourDetailsProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <section className="border-default flex flex-col gap-3 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium">{DOCUMENT_DETAILS.yourDetails}</h3>
        <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
          {DOCUMENT_DETAILS.edit}
        </Button>
      </div>
      <dl className="grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[10rem_1fr] sm:gap-y-2">
        {getDocumentDetails(type, state.details).map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-secondary">{label}</dt>
            <dd className="wrap-anywhere max-sm:mb-2">{value}</dd>
          </div>
        ))}
      </dl>
      {isEditing && <EditDetailsModal state={state} onClose={() => setIsEditing(false)} />}
    </section>
  );
}
