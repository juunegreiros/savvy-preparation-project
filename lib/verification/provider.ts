import type { FileIssueCode } from "@/lib/documents/constants";

/** Who checks the files. The app knows only this type, so a real service can replace the mock. */
export type VerificationProvider = {
  /** Returns what is wrong in the file, or null when it is fine. */
  check: (document: { id: string; fileName: string }) => Promise<FileIssueCode | null>;
};
