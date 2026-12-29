"use client";

import { Card, StatusBadge } from "@toraline.tech/ui";
import type { ReactNode } from "react";

import { DOCUMENT_STATUS_LABELS, DOCUMENTS } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";

type DocumentCardProps = {
  document: DocumentState;
  /** One line about the document. */
  description: string;
  /** What the advisor can do with the document. */
  children?: ReactNode;
};

/** One needed document: its name, its status and one line about it. */
export function DocumentCard({ document, description, children }: DocumentCardProps) {
  return (
    <Card as="li" variant="strong" className="flex flex-col items-start gap-3 p-4">
      <h3 className="label-lg">{DOCUMENTS[document.type].name}</h3>
      <div role="status">
        <StatusBadge label={DOCUMENT_STATUS_LABELS[document.status]} />
      </div>
      <p className="text-tertiary text-sm wrap-anywhere">{description}</p>
      {children}
    </Card>
  );
}
