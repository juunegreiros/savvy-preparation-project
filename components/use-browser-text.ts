import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

/** Returns a text that only the browser can write, for example a time. The server writes nothing in its place. */
export function useBrowserText(getText: () => string): string {
  return useSyncExternalStore(subscribeToNothing, getText, () => "");
}
