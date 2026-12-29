import { setTimeout } from "node:timers/promises";

import { FILE_ISSUE_CODES, type FileIssueCode } from "@/lib/documents/constants";

import type { VerificationProvider } from "./provider";

const CHECK_TIME_IN_MILLISECONDS = 2000;

/** The answer of the mock: the issue that is in the name of the file, or null. */
export function findIssueInName(fileName: string): FileIssueCode | null {
  const name = fileName.toLowerCase();
  return FILE_ISSUE_CODES.find((code) => name.includes(code)) ?? null;
}

/** A check for the demo. It never opens the file. */
export const mockProvider: VerificationProvider = {
  async check({ fileName }) {
    await setTimeout(CHECK_TIME_IN_MILLISECONDS);
    return findIssueInName(fileName);
  },
};
