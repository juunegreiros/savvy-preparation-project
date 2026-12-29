"use client";

import { ActionsTh, DataTable, DataTableMessage, Th } from "@toraline.tech/ui";

import { ArrowUpIcon, SortIcon } from "@/components/icons";
import {
  DOCUMENT_TABLE,
  SORT_COLUMN_LABELS,
  SORT_COLUMNS,
  type SortColumn,
} from "@/lib/documents/constants";
import type { DocumentLine, Sort } from "@/lib/documents/table";
import type { OnboardingDetails } from "@/lib/onboarding/types";

import { DocumentRow } from "./document-row";
import type { Uploads } from "./use-uploads";

const COLUMN_WIDTHS: Record<SortColumn, string> = {
  document: "w-88 pl-5!",
  status: "w-44",
  file: "w-72",
  lastUpdate: "",
};

const HEADER_CLASS = "bg-muted! text-secondary!";

type DocumentTableProps = {
  lines: DocumentLine[];
  details: OnboardingDetails;
  sort: Sort;
  onSort: (column: SortColumn) => void;
  uploads: Uploads;
  /** What the table says when it has no line. */
  emptyText: string;
};

/** Every document in one table. The name of a column sorts by it. */
export function DocumentTable({
  lines,
  details,
  sort,
  onSort,
  uploads,
  emptyText,
}: DocumentTableProps) {
  return (
    <DataTable caption={DOCUMENT_TABLE.caption} className="border-default border shadow-none!">
      <thead>
        <tr>
          {SORT_COLUMNS.map((column) => (
            <SortHeader key={column} column={column} sort={sort} onSort={onSort} />
          ))}
          <ActionsTh className={HEADER_CLASS} />
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          <DocumentRow key={line.document.key} line={line} details={details} uploads={uploads} />
        ))}
        {lines.length === 0 && (
          <DataTableMessage colSpan={SORT_COLUMNS.length + 1}>{emptyText}</DataTableMessage>
        )}
      </tbody>
    </DataTable>
  );
}

type SortHeaderProps = Pick<DocumentTableProps, "sort" | "onSort"> & { column: SortColumn };

function SortHeader({ column, sort, onSort }: SortHeaderProps) {
  const isSorted = sort.column === column;
  const direction = sort.isReversed ? "descending" : "ascending";
  const className = `${HEADER_CLASS} ${COLUMN_WIDTHS[column]}`;

  return (
    <Th aria-sort={isSorted ? direction : undefined} className={className}>
      <button
        type="button"
        onClick={() => onSort(column)}
        className={`focus-visible:outline-focus inline-flex cursor-pointer items-center gap-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 ${isSorted ? "text-primary" : ""}`}
      >
        {SORT_COLUMN_LABELS[column]}
        {isSorted ? (
          <ArrowUpIcon className={`size-3.5 ${sort.isReversed ? "rotate-180" : ""}`} />
        ) : (
          <SortIcon className="size-3.5" />
        )}
      </button>
    </Th>
  );
}
