"use client";

import { DocumentRow, StatusBadge } from "@toraline.tech/ui";

import { FileLinks } from "@/components/documents/file-links";
import { useBrowserText } from "@/components/use-browser-text";
import { DOCUMENT_HISTORY, DOCUMENT_STATUS_LABELS, EMPTY_LINE } from "@/lib/documents/constants";
import { getHistoryText } from "@/lib/documents/history";
import type { SentFile } from "@/lib/documents/types";

import { DetailSection } from "./detail-section";

/** Every file that was sent for a document, newest first. With nothing sent, there is no section. */
export function History({ files }: { files: SentFile[] }) {
  if (files.length === 0) return null;

  return (
    <DetailSection title={DOCUMENT_HISTORY.title}>
      <ul className="flex flex-col gap-3">
        {files.map((file) => (
          <li key={file.id} className="border-default rounded-lg border">
            <HistoryRow file={file} />
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}

function HistoryRow({ file }: { file: SentFile }) {
  const { id, fileName, status } = file;
  const text = useBrowserText(() => getHistoryText(file));

  return (
    <DocumentRow
      title={fileName}
      meta={text || EMPTY_LINE}
      status={<StatusBadge label={DOCUMENT_STATUS_LABELS[status]} />}
      action={<FileLinks id={id} name={fileName} />}
    />
  );
}
