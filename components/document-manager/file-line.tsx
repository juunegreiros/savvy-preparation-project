"use client";

import type { ReactNode } from "react";

import { FileIcon } from "@/components/icons";
import { useBrowserText } from "@/components/use-browser-text";
import { getRemoveRefusal } from "@/lib/documents/card";
import { EMPTY_LINE } from "@/lib/documents/constants";
import { getFileText } from "@/lib/documents/file-text";
import type { SentFile } from "@/lib/documents/types";

import { FileActions, RemoveButton } from "./file-actions";

type FileBoxProps = {
  fileName: string;
  /** One line about the file. */
  text: string;
  /** The icons of the file. */
  actions: ReactNode;
};

/** A file in a box: its name, one line about it, and its icons. */
export function FileBox({ fileName, text, actions }: FileBoxProps) {
  return (
    <div className="bg-page border-default flex items-center gap-2.5 rounded-lg border py-2.5 pr-2 pl-3">
      <FileIcon className="text-primary size-4.5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-sm font-medium" title={fileName}>
          {fileName}
        </p>
        <p className="text-tertiary text-xs wrap-anywhere">{text || EMPTY_LINE}</p>
      </div>
      <div className="flex shrink-0">{actions}</div>
    </div>
  );
}

/** The current file of a document. */
export function CurrentFileLine({ file }: { file: SentFile }) {
  const text = useBrowserText(() => getFileText(file));

  return (
    <FileBox
      fileName={file.fileName}
      text={text}
      actions={
        <>
          <FileActions file={file} />
          <RemoveButton fileName={file.fileName} refusal={getRemoveRefusal(file.status)} />
        </>
      }
    />
  );
}
