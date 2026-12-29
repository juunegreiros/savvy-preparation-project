"use client";

import { Td, Tr } from "@toraline.tech/ui";
import Link from "next/link";

import { DownloadIcon } from "@/components/icons";
import { Moment } from "@/components/moment";
import { getDownloadUrl } from "@/lib/documents/client";
import { DOCUMENT_TABLE, FILE_LINKS } from "@/lib/documents/constants";
import { describeDocument } from "@/lib/documents/descriptions";
import type { DocumentLine } from "@/lib/documents/table";
import { getDocumentUrl } from "@/lib/onboarding/constants";
import type { OnboardingDetails } from "@/lib/onboarding/types";

import { DocumentActions } from "./document-actions";
import { DocumentStatusWithHint } from "./document-status";
import { Hint } from "./hint";

const LINK_CLASS =
  "text-primary focus-visible:outline-focus rounded-md underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2";

type DocumentRowProps = {
  line: DocumentLine;
  details: OnboardingDetails;
};

/** One line of the table: the document, its status, its current file and its last update. */
export function DocumentRow({ line, details }: DocumentRowProps) {
  const { document } = line;

  return (
    <Tr hoverable className="[&:last-child>td]:border-b-0 [&>td]:border-default">
      <Td className="h-16 pl-5!">
        <Link
          href={getDocumentUrl(document.key)}
          scroll={false}
          className={`${LINK_CLASS} font-medium wrap-anywhere`}
        >
          {document.name}
        </Link>
        <p className="text-tertiary mt-0.5 text-xs wrap-anywhere">
          {describeDocument(document.type, details)}
        </p>
      </Td>
      <Td>
        <DocumentStatusWithHint line={line} />
      </Td>
      <Td>
        <CurrentFile line={line} />
      </Td>
      <Td className="text-secondary">
        {document.statusChangedAt && <Moment at={document.statusChangedAt} />}
      </Td>
      <Td align="right" className="pr-4!">
        <DocumentActions line={line} />
      </Td>
    </Tr>
  );
}

/** The link that downloads the current file, and how many files came before it. */
function CurrentFile({ line: { document, file } }: { line: DocumentLine }) {
  if (!file) return null;
  const earlierCount = document.history.length - 1;

  return (
    <div className="flex items-center gap-1.5">
      <a
        href={getDownloadUrl(file.id)}
        aria-label={`${FILE_LINKS.download} ${file.fileName}`}
        className={`${LINK_CLASS} inline-flex min-w-0 items-center gap-1.5`}
      >
        <DownloadIcon className="size-3.5 shrink-0" />
        <span className="wrap-anywhere">{file.fileName}</span>
      </a>
      {earlierCount > 0 && (
        <Hint label={DOCUMENT_TABLE.getEarlierFilesLabel(earlierCount)}>
          <Link
            href={getDocumentUrl(document.key)}
            scroll={false}
            className="bg-selected text-primary focus-visible:outline-focus rounded-full px-1.75 py-0.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            +{earlierCount}
          </Link>
        </Hint>
      )}
    </div>
  );
}
