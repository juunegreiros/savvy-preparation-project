import { ISSUES } from "@/lib/verification/issues";

import type { NewDocument } from "./add-document";
import {
  DETAILS_CHANGED,
  DOCUMENT_FILTERS,
  DOCUMENT_STATUS_LABELS,
  DOCUMENTS,
  SLOW_VALIDATION_HINT,
  STATUS_GROUPS,
  STATUS_HINTS,
  type DocumentFilter,
  type DocumentGroup,
  type LineStatus,
  type SortColumn,
} from "./constants";
import type { DocumentState, SentFile } from "./types";

/** A file that is on its way to the server, or that didn't get there. Only the browser knows it. */
export type Upload = {
  file: File;
  startedAt: string;
  /** The part of the file that was sent, from 0 to 1. */
  sentPart: number;
  hasFailed: boolean;
  /** The document that this upload adds. The server saves it together with the file. */
  newDocument?: NewDocument;
};

/** One document as Document Manager shows it. */
export type DocumentLine = {
  document: DocumentState;
  status: LineStatus;
  /** What a person reads as the status. */
  label: string;
  /** What the advisor can do about the status. */
  hint: string;
  /** The current file. A form to sign again keeps its old file here. */
  file: SentFile | null;
  /** The new file that is not saved yet, or null. */
  upload: Upload | null;
  /** When the status changed, or null when nothing was saved. */
  updatedAt: string | null;
};

export type Sort = { column: SortColumn; isReversed: boolean };

/** The first order of the table: what needs action comes first. */
export const FIRST_SORT: Sort = { column: "status", isReversed: false };

const GROUP_ORDER: Record<DocumentGroup, number> = { needs_action: 0, validating: 1, done: 2 };

function getHint({ issueCode, canCheckAgain }: DocumentState, status: DocumentState["status"]): string {
  if (issueCode) return `${ISSUES[issueCode].message} ${ISSUES[issueCode].fix}`;
  return canCheckAgain ? SLOW_VALIDATION_HINT : STATUS_HINTS[status];
}

/** Returns how much of a file was sent: "65%". */
export function formatPercent({ sentPart }: Upload): string {
  return `${Math.floor(sentPart * 100)}%`;
}

function getUploadingLine(document: DocumentState, upload: Upload): DocumentLine {
  const status = upload.hasFailed ? "upload_failed" : "uploading";
  const label = DOCUMENT_STATUS_LABELS[status];
  return {
    document,
    status,
    label: upload.hasFailed ? label : `${label} ${formatPercent(upload)}`,
    hint: STATUS_HINTS[status],
    file: document.history[0] ?? null,
    upload,
    updatedAt: upload.startedAt,
  };
}

/** Returns what Document Manager shows about a document. A new file that is not saved yet comes first. */
export function getDocumentLine(document: DocumentState, upload?: Upload): DocumentLine {
  if (upload) return getUploadingLine(document, upload);
  // The server says "needed" for a form to sign again. Here the advisor sees the old file, and that it needs a fix.
  const status = document.issueCode === DETAILS_CHANGED ? "needs_fix" : document.status;
  return {
    document,
    status,
    label: DOCUMENT_STATUS_LABELS[status],
    hint: getHint(document, status),
    file: document.history[0] ?? null,
    upload: null,
    updatedAt: document.statusChangedAt,
  };
}

/** An added document as the server would answer it with nothing saved. */
function createUnsavedDocument({ id, type, name }: NewDocument): DocumentState {
  return {
    key: id,
    name: name ?? DOCUMENTS[type].name,
    type,
    isRequired: false,
    status: "needed",
    file: null,
    issueCode: null,
    missingStep: null,
    statusChangedAt: null,
    canCheckAgain: false,
    history: [],
  };
}

/** Returns a line for each saved document, and then for each one whose first upload didn't end. */
export function getDocumentLines(
  saved: DocumentState[],
  uploads: Record<string, Upload>,
): DocumentLine[] {
  const unsaved = Object.values(uploads)
    .flatMap(({ newDocument }) => newDocument ?? [])
    .filter(({ id }) => !saved.some(({ key }) => key === id))
    .map(createUnsavedDocument);
  return [...saved, ...unsaved].map((document) => getDocumentLine(document, uploads[document.key]));
}

function isInFilter({ status }: DocumentLine, filter: DocumentFilter): boolean {
  return filter === "all" || STATUS_GROUPS[status] === filter;
}

/** Returns the lines of one filter. */
export function filterLines(lines: DocumentLine[], filter: DocumentFilter): DocumentLine[] {
  return lines.filter((line) => isInFilter(line, filter));
}

/** Returns how many lines each filter has. */
export function countLines(lines: DocumentLine[]): Record<DocumentFilter, number> {
  const [all, needs_action, validating, done] = DOCUMENT_FILTERS.map(
    (filter) => filterLines(lines, filter).length,
  );
  return { all, needs_action, validating, done };
}

/** What each column compares. Null is a line with nothing in the column. */
const SORT_VALUES: Record<SortColumn, (line: DocumentLine) => string | null> = {
  document: ({ document }) => document.name,
  status: ({ status }) => String(GROUP_ORDER[STATUS_GROUPS[status]]),
  file: ({ file, upload }) => upload?.file.name ?? file?.fileName ?? null,
  lastUpdate: ({ updatedAt }) => updatedAt,
};

/** Returns the lines in the order of a column. Equal lines keep the order of the server, and a line with nothing in the column is always last. */
export function sortLines(lines: DocumentLine[], { column, isReversed }: Sort): DocumentLine[] {
  const getValue = SORT_VALUES[column];
  return lines.toSorted((first, second) => {
    const [a, b] = [getValue(first), getValue(second)];
    if (a === null || b === null) return Number(a === null) - Number(b === null);
    return isReversed ? b.localeCompare(a) : a.localeCompare(b);
  });
}
