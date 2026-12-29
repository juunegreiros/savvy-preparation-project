"use client";

import { Modal } from "@toraline.tech/ui";
import { useState } from "react";

import { SignDrawer } from "@/components/documents/sign-drawer";
import { FileIcon } from "@/components/icons";
import { DOCUMENT_STATUS_LABELS } from "@/lib/documents/constants";
import { describeDocument } from "@/lib/documents/descriptions";
import type { DocumentLine } from "@/lib/documents/table";
import { isForm } from "@/lib/forms/fields";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DocumentCard } from "./document-card";
import { DocumentStatusBadge } from "./document-status";
import type { Uploads } from "./use-uploads";

const NAME_ID = "open-document-name";

type DocumentModalProps = {
  state: OnboardingState;
  line: DocumentLine;
  uploads: Uploads;
  onClose: () => void;
};

/** The details of one document, above the table. Its form opens in their place, and they come back when it closes. */
export function DocumentModal({ state, line, uploads, onClose }: DocumentModalProps) {
  const { document } = line;
  const [isReadingForm, setIsReadingForm] = useState(false);

  if (isReadingForm && isForm(document.type)) {
    return <SignDrawer type={document.type} onClose={() => setIsReadingForm(false)} />;
  }

  return (
    <Modal
      aria-labelledby={NAME_ID}
      onClose={onClose}
      // The design has one card: no line under the title, and 560 pixels.
      className="md:max-w-140! [&>[data-slot=body]]:p-4! [&>[data-slot=body]]:pt-1! [&>[data-slot=header]]:items-start [&>[data-slot=header]]:border-b-0 [&>[data-slot=header]]:pt-4 [&>[data-slot=header]]:pl-4"
      title={
        <span className="flex gap-3">
          <span className="bg-muted flex size-12 shrink-0 items-center justify-center rounded-lg">
            <FileIcon className="text-primary size-5.5" />
          </span>
          <span className="flex min-w-0 flex-col gap-1 text-sm">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span id={NAME_ID} className="wrap-anywhere">
                {document.name}
              </span>
              <span role="status">
                {/* A screen reader reads each change here, so it has no percentage. */}
                <DocumentStatusBadge
                  line={{ status: line.status, label: DOCUMENT_STATUS_LABELS[line.status] }}
                />
              </span>
            </span>
            <span className="text-tertiary font-normal wrap-anywhere">
              {describeDocument(document.type, state.details)}
            </span>
          </span>
        </span>
      }
    >
      <DocumentCard
        state={state}
        line={line}
        uploads={uploads}
        onReadForm={() => setIsReadingForm(true)}
      />
    </Modal>
  );
}
