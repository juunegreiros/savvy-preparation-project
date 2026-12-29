"use client";

import { Card } from "@toraline.tech/ui";
import type { ReactNode } from "react";

type DetailSectionProps = {
  title: string;
  /** A button next to the title. */
  action?: ReactNode;
  children: ReactNode;
};

/** One part of the drawer of a document, with its title. */
export function DetailSection({ title, action, children }: DetailSectionProps) {
  return (
    <Card as="section" variant="strong" className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="heading-section">{title}</h3>
        {action}
      </div>
      {children}
    </Card>
  );
}

/** Labels with their values, one under the other. */
export function DetailRows({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[10rem_1fr] sm:gap-y-3">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-secondary">{label}</dt>
          <dd className="wrap-anywhere max-sm:mb-2">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
