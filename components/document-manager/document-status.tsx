"use client";

import { StatusBadge, type StatusBadgeProps } from "@toraline.tech/ui";

import type { LineStatus } from "@/lib/documents/constants";
import type { DocumentLine } from "@/lib/documents/table";

import { Hint } from "./hint";

const STATUS_LOOKS: Record<LineStatus, StatusBadgeProps["variant"]> = {
  needed: "neutral",
  uploading: "info",
  upload_failed: "error",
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
    <Hint label={line.hint}>
      {/* A tooltip opens with the keyboard only on something that can get the focus. */}
      <span
        tabIndex={0}
        className="focus-visible:outline-focus rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <DocumentStatusBadge line={line} />
      </span>
    </Hint>
  );
}
