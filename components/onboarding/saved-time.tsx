"use client";

import { useBrowserText } from "@/components/use-browser-text";
import { formatDay, formatTime, isToday } from "@/lib/time";

function formatSavedAt(savedAt: string): string {
  const date = new Date(savedAt);
  if (isToday(date)) return `Saved at ${formatTime(date)}`;
  return `Saved on ${formatDay(date)} at ${formatTime(date)}`;
}

/** Says when the onboarding was last saved. */
export function SavedTime({ savedAt }: { savedAt: string | undefined }) {
  const text = useBrowserText(() => (savedAt ? formatSavedAt(savedAt) : ""));

  return (
    <p role="status" className="text-tertiary text-sm max-sm:order-first max-sm:w-full sm:ml-auto">
      {text}
    </p>
  );
}
