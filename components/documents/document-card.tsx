"use client";

import { Card, StatusBadge } from "@toraline.tech/ui";
import type { ReactNode } from "react";

import { DOCUMENT_STATUS_LABELS, DOCUMENTS } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";

type DocumentCardProps = {
  document: DocumentState;
  /** What the advisor can do with the document. */
  children?: ReactNode;
};

/** One needed document: its name, its status and one line about it. */
export function DocumentCard({ document, children }: DocumentCardProps) {
  const { name, description } = DOCUMENTS[document.type];

  return (
    <Card as="li" variant="strong" className="flex flex-col items-start gap-3 p-4">
      <h3 className="label-lg">{name}</h3>
      <StatusBadge label={DOCUMENT_STATUS_LABELS[document.status]} />
      <p className="text-tertiary text-sm">{description}</p>
      {children}
    </Card>
  );
}
