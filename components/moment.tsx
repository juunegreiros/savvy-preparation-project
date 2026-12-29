"use client";

import { formatMoment } from "@/lib/time";

import { useBrowserText } from "./use-browser-text";

/** A day and a time, in the time zone of the browser. */
export function Moment({ at }: { at: string }) {
  const text = useBrowserText(() => formatMoment(new Date(at)));
  return <time dateTime={at}>{text}</time>;
}
