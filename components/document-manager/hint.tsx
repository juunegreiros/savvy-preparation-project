"use client";

import { Tooltip, type TooltipProps } from "@toraline.tech/ui";

/** A tooltip above an element. A long text goes to a second line, so it fits on a phone. */
export function Hint(props: Pick<TooltipProps, "label" | "children">) {
  return (
    <Tooltip
      {...props}
      side="top"
      className="[&_[role=tooltip]]:w-max [&_[role=tooltip]]:max-w-[min(25rem,calc(100vw-2rem))] [&_[role=tooltip]]:whitespace-normal"
    />
  );
}
