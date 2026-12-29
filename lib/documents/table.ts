import { ISSUES } from "@/lib/verification/issues";

import {
  DETAILS_CHANGED,
  DOCUMENT_FILTERS,
  DOCUMENT_STATUS_LABELS,
  SLOW_VALIDATION_HINT,
  STATUS_GROUPS,
  STATUS_HINTS,
  type DocumentFilter,
  type DocumentGroup,
  type DocumentStatus,
  type SortColumn,
} from "./constants";
import type { DocumentState, SentFile } from "./types";

/** One document as Document Manager shows it. */
export type DocumentLine = {
  document: DocumentState;
  status: DocumentStatus;
  /** What a person reads as the status. */
  label: string;
  /** What the advisor can do about the status. */
  hint: string;
  /** The current file. A form to sign again keeps its old file here. */
  file: SentFile | null;
};

export type Sort = { column: SortColumn; isReversed: boolean };

/** The first order of the table: what needs action comes first. */
export const FIRST_SORT: Sort = { column: "status", isReversed: false };

const GROUP_ORDER: Record<DocumentGroup, number> = { needs_action: 0, validating: 1, done: 2 };

function getHint({ issueCode, canCheckAgain }: DocumentState, status: DocumentStatus): string {
  if (issueCode) return `${ISSUES[issueCode].message} ${ISSUES[issueCode].fix}`;
  return canCheckAgain ? SLOW_VALIDATION_HINT : STATUS_HINTS[status];
}

/** Returns what Document Manager shows about a document. */
export function getDocumentLine(document: DocumentState): DocumentLine {
  // The server says "needed" for a form to sign again. Here the advisor sees the old file, and that it needs a fix.
  const status = document.issueCode === DETAILS_CHANGED ? "needs_fix" : document.status;
  return {
    document,
    status,
    label: DOCUMENT_STATUS_LABELS[status],
    hint: getHint(document, status),
    file: document.history[0] ?? null,
  };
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
  file: ({ file }) => file?.fileName ?? null,
  lastUpdate: ({ document }) => document.statusChangedAt,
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
