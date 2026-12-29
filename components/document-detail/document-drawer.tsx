"use client";

import { Button, DocumentRow, Drawer, StatusBadge } from "@toraline.tech/ui";
import { useState } from "react";

import { FileLinks } from "@/components/documents/file-links";
import { SignDrawer } from "@/components/documents/sign-drawer";
import { Moment } from "@/components/moment";
import { DOCUMENT_DRAWER, DOCUMENT_STATUS_LABELS, DOCUMENTS } from "@/lib/documents/constants";
import { getDocumentDetails } from "@/lib/documents/details";
import type { DocumentState } from "@/lib/documents/types";
import { isForm } from "@/lib/forms/fields";
import { needsAction } from "@/lib/onboarding/status";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DetailRows, DetailSection } from "./detail-section";
import { EditDetailsModal } from "./edit-details-modal";
import { FixMessage } from "./fix-message";
import { SlowCheckMessage } from "./slow-check-message";

type DocumentDrawerProps = {
  state: OnboardingState;
  document: DocumentState;
  onClose: () => void;
};

/** One document: its status, what to fix, the details in it, and its file. */
export function DocumentDrawer({ state, document, onClose }: DocumentDrawerProps) {
  const { type, status, file, issueCode, canCheckAgain } = document;
  const [isEditing, setIsEditing] = useState(false);
  const [isReading, setIsReading] = useState(false);

  return (
    <>
      <Drawer
        wide
        title={DOCUMENTS[type].name}
        onClose={onClose}
        actions={
          <div role="status">
            <StatusBadge label={DOCUMENT_STATUS_LABELS[status]} />
          </div>
        }
      >
        <div className="flex flex-col gap-4 md:gap-6">
          {needsAction(document) && (
            <FixMessage document={document} onRead={() => setIsReading(true)} />
          )}
          {canCheckAgain && file && <SlowCheckMessage type={type} documentId={file.id} />}
          <DetailSection
            title={DOCUMENT_DRAWER.details}
            action={
              issueCode === "mismatch" && (
                <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
                  {DOCUMENT_DRAWER.edit}
                </Button>
              )
            }
          >
            <DetailRows rows={getDocumentDetails(type, state.details)} />
          </DetailSection>
          {file?.signedName && (
            <DetailSection title={DOCUMENT_DRAWER.signature}>
              <DetailRows
                rows={[
                  [DOCUMENT_DRAWER.signedBy, file.signedName],
                  [DOCUMENT_DRAWER.signedAt, <Moment key="signedAt" at={file.createdAt} />],
                ]}
              />
            </DetailSection>
          )}
          {file && (
            <DetailSection title={DOCUMENT_DRAWER.file}>
              <DocumentRow
                className="border-default rounded-lg border"
                title={file.fileName}
                status={<FileLinks document={document} />}
              />
            </DetailSection>
          )}
        </div>
      </Drawer>
      {isEditing && <EditDetailsModal state={state} onClose={() => setIsEditing(false)} />}
      {isReading && isForm(type) && <SignDrawer type={type} onClose={() => setIsReading(false)} />}
    </>
  );
}
