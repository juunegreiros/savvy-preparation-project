"use client";

import type { ReactNode } from "react";

import { FileIcon } from "@/components/icons";
import { useBrowserText } from "@/components/use-browser-text";
import { getRemoveRefusal } from "@/lib/documents/card";
import { EMPTY_LINE, UPLOAD } from "@/lib/documents/constants";
import { getFileText } from "@/lib/documents/file-text";
import type { SentFile } from "@/lib/documents/types";

import { FileActions, RemoveButton } from "./file-actions";
import { useRemoveFile } from "./use-remove-file";

type FileBoxProps = {
  /** What is under the line, for example a bar. */
  children?: ReactNode;
  fileName: string;
  /** One line about the file. */
  text: string;
  /** The icons of the file. */
  actions: ReactNode;
};

/** A file in a box: its name, one line about it, and its icons. */
export function FileBox({ fileName, text, actions, children }: FileBoxProps) {
  return (
    <div className="bg-page border-default rounded-lg border py-2.5 pr-2 pl-3">
      <div className="flex items-center gap-2.5">
        <FileIcon className="text-primary size-4.5 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-sm font-medium" title={fileName}>
            {fileName}
          </p>
          <p className="text-tertiary text-xs wrap-anywhere">{text || EMPTY_LINE}</p>
        </div>
        <div className="flex shrink-0 items-center">{actions}</div>
      </div>
      {children}
    </div>
  );
}

type CurrentFileLineProps = {
  documentKey: string;
  file: SentFile;
};

/** The current file of a document. It can be removed while it was not sent. */
export function CurrentFileLine({ documentKey, file }: CurrentFileLineProps) {
  const text = useBrowserText(() => getFileText(file));
  const { remove, hasFailed } = useRemoveFile(documentKey);

  return (
    <>
      <FileBox
        fileName={file.fileName}
        text={text}
        actions={
          <>
            <FileActions file={file} />
            <RemoveButton
              fileName={file.fileName}
              refusal={getRemoveRefusal(file.status)}
              onClick={() => remove(file.id)}
            />
          </>
        }
      />
      {hasFailed && (
        <p role="alert" className="text-error text-sm">
          {UPLOAD.removeFailed}
        </p>
      )}
    </>
  );
}
