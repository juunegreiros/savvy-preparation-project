"use client";

import { StatusBadge, Tooltip, type StatusBadgeProps } from "@toraline.tech/ui";

import type { DocumentStatus } from "@/lib/documents/constants";
import type { DocumentLine } from "@/lib/documents/table";

const STATUS_LOOKS: Record<DocumentStatus, StatusBadgeProps["variant"]> = {
  needed: "neutral",
  uploaded: "info",
  checking: "info",
  needs_fix: "warning",
  verified: "success",
  signed: "success",
};

type DocumentStatusBadgeProps = { line: Pick<DocumentLine, "status" | "label"> };

/** The status of a document, in the color of its meaning. */
export function DocumentStatusBadge({ line: { status, label } }: DocumentStatusBadgeProps) {
  return <StatusBadge dot variant={STATUS_LOOKS[status]} label={label} />;
}

/** The status of a document, with what to do about it on hover and on keyboard focus. */
export function DocumentStatusWithHint({ line }: { line: DocumentLine }) {
  return (
    <Tooltip
      side="top"
      label={line.hint}
      className="[&_[role=tooltip]]:w-max [&_[role=tooltip]]:max-w-100 [&_[role=tooltip]]:whitespace-normal"
    >
      {/* A tooltip opens with the keyboard only on something that can get the focus. */}
      <span
        tabIndex={0}
        className="focus-visible:outline-focus rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <DocumentStatusBadge line={line} />
      </span>
    </Tooltip>
  );
}
