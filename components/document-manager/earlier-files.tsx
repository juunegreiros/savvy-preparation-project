"use client";

import { StatusBadge, type StatusBadgeProps } from "@toraline.tech/ui";

import { useBrowserText } from "@/components/use-browser-text";
import {
  DOCUMENT_DETAILS,
  EARLIER_FILE_LABELS,
  EARLIER_FILE_RESULTS,
  EMPTY_LINE,
  type EarlierFileResult,
} from "@/lib/documents/constants";
import { getEarlierFileText } from "@/lib/documents/file-text";
import type { SentFile } from "@/lib/documents/types";

import { FileActions } from "./file-actions";

const RESULT_LOOKS: Record<EarlierFileResult, StatusBadgeProps["variant"]> = {
  notValidated: "neutral",
  outdated: "neutral",
  rejected: "error",
};

/** The files that came before the current one, newest first. With none, there is no section. */
export function EarlierFiles({ files }: { files: SentFile[] }) {
  if (files.length === 0) return null;

  return (
    <section aria-labelledby="earlier-files" className="flex flex-col gap-1">
      <h3 id="earlier-files" className="text-sm font-medium">
        {DOCUMENT_DETAILS.earlierFiles}
      </h3>
      <ul className="divide-default divide-y">
        {files.map((file) => (
          <li key={file.id} className="flex items-center gap-2 py-2.5">
            <EarlierFile file={file} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function EarlierFile({ file }: { file: SentFile }) {
  const text = useBrowserText(() => getEarlierFileText(file));
  const result = EARLIER_FILE_RESULTS[file.status];

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-sm font-medium wrap-anywhere">{file.fileName}</p>
          <StatusBadge dot variant={RESULT_LOOKS[result]} label={EARLIER_FILE_LABELS[result]} />
        </div>
        <p className="text-tertiary text-xs wrap-anywhere">{text || EMPTY_LINE}</p>
      </div>
      <div className="flex shrink-0">
        <FileActions file={file} />
      </div>
    </>
  );
}
