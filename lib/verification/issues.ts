import type { IssueCode } from "@/lib/documents/constants";

export type Issue = {
  message: string;
  /** What the advisor can do. */
  fix: string;
};

/** What a person reads for each reason that a document is not accepted. */
export const ISSUES: Record<IssueCode, Issue> = {
  expired: { message: "Your document has expired.", fix: "Upload a current one." },
  incomplete: {
    message: "We received only part of the document.",
    fix: "Upload one PDF with every page.",
  },
  unreadable: {
    message: "The text is too blurry or the file is locked.",
    fix: "Upload a clearer copy with no password.",
  },
  unsigned: { message: "The document isn’t signed.", fix: "Sign it and upload it again." },
  mismatch: {
    message: "The document shows something different from what you typed.",
    fix: "Correct the detail, or upload the right document.",
  },
  details_changed: { message: "Your details changed.", fix: "Please sign again." },
};
