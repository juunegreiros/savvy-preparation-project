import { useState } from "react";

import type { DocumentFilter, SortColumn } from "@/lib/documents/constants";
import {
  countLines,
  FIRST_SORT,
  filterLines,
  sortLines,
  type DocumentLine,
} from "@/lib/documents/table";

/** Holds the filter and the order of the table. Pressing the column that already sorts reverses it. */
export function useDocumentTable(lines: DocumentLine[]) {
  const [filter, setFilter] = useState<DocumentFilter>("all");
  const [sort, setSort] = useState(FIRST_SORT);

  function sortBy(column: SortColumn): void {
    setSort((current) => ({
      column,
      isReversed: current.column === column && !current.isReversed,
    }));
  }

  return {
    counts: countLines(lines),
    filter,
    setFilter,
    sort,
    sortBy,
    visibleLines: sortLines(filterLines(lines, filter), sort),
  };
}
