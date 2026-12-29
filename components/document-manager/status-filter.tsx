"use client";

import { ChoiceChip, FieldGroup } from "@toraline.tech/ui";

import {
  DOCUMENT_FILTER_LABELS,
  DOCUMENT_FILTERS,
  DOCUMENT_TABLE,
  type DocumentFilter,
} from "@/lib/documents/constants";

type StatusFilterProps = {
  filter: DocumentFilter;
  counts: Record<DocumentFilter, number>;
  onChange: (filter: DocumentFilter) => void;
};

/** The chips that choose which documents the table shows, each with its count. */
export function StatusFilter({ filter, counts, onChange }: StatusFilterProps) {
  return (
    <FieldGroup legend={DOCUMENT_TABLE.filter} hideLegend layout="wrap">
      {DOCUMENT_FILTERS.map((option) => (
        <ChoiceChip
          key={option}
          type="radio"
          name="document-filter"
          className="h-8! px-3.5! font-medium!"
          checked={option === filter}
          onChange={() => onChange(option)}
          label={
            <>
              {DOCUMENT_FILTER_LABELS[option]}{" "}
              <span className="ml-0.5 font-normal opacity-70">{counts[option]}</span>
            </>
          }
        />
      ))}
    </FieldGroup>
  );
}
