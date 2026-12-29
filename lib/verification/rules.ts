import type { DocumentRecord } from "@/lib/documents/repository";

import { SLOW_CHECK_MILLISECONDS } from "./constants";

/** Returns the moment that separates a slow check from a normal one: a slow check started then, or before it. */
export function getSlowCheckLimit(): Date {
  return new Date(Date.now() - SLOW_CHECK_MILLISECONDS);
}

/** Says if a document is being checked for too long. */
export function isCheckSlow({
  status,
  statusChangedAt,
}: Pick<DocumentRecord, "status" | "statusChangedAt">): boolean {
  return status === "checking" && statusChangedAt <= getSlowCheckLimit();
}
