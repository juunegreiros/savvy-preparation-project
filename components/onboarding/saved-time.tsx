"use client";

import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

function formatSavedAt(savedAt: string): string {
  const date = new Date(savedAt);
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  if (date.toDateString() === new Date().toDateString()) return `Saved at ${time}`;

  const day = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return `Saved on ${day} at ${time}`;
}

/** Says when the onboarding was last saved. Only the browser knows the time zone, so the server writes nothing. */
export function SavedTime({ savedAt }: { savedAt: string | undefined }) {
  const text = useSyncExternalStore(
    subscribeToNothing,
    () => (savedAt ? formatSavedAt(savedAt) : ""),
    () => "",
  );

  return (
    <p role="status" className="text-tertiary text-sm max-sm:order-first max-sm:w-full sm:ml-auto">
      {text}
    </p>
  );
}
