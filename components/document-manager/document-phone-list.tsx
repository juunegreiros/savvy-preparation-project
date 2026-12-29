"use client";

import Link from "next/link";

import type { DocumentLine } from "@/lib/documents/table";
import { getDocumentUrl } from "@/lib/onboarding/constants";

import { DocumentActions } from "./document-actions";
import { DocumentStatusBadge } from "./document-status";
import type { Uploads } from "./use-uploads";

type DocumentPhoneListProps = {
  lines: DocumentLine[];
  uploads: Uploads;
  /** What the list says when it has no line. */
  emptyText: string;
};

/** The documents on a phone: the name, the status and the three dots. A press on a line opens the document. */
export function DocumentPhoneList({ lines, uploads, emptyText }: DocumentPhoneListProps) {
  if (lines.length === 0) return <p className="text-secondary py-8 text-center">{emptyText}</p>;

  return (
    <ul className="bg-surface border-default divide-default divide-y rounded-xl border">
      {lines.map((line) => (
        <li key={line.document.key} className="flex items-center gap-3 py-3.5 pr-2">
          <Link
            href={getDocumentUrl(line.document.key)}
            scroll={false}
            className="focus-visible:outline-focus flex min-w-0 flex-1 flex-col items-start gap-1.5 rounded-md pl-4 text-sm focus-visible:outline-2"
          >
            <span className="font-medium wrap-anywhere">{line.document.name}</span>
            <DocumentStatusBadge line={line} />
          </Link>
          <DocumentActions line={line} uploads={uploads} />
        </li>
      ))}
    </ul>
  );
}
