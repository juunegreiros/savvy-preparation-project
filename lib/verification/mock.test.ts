import { expect, it } from "vitest";

import { findIssueInName } from "./mock";

it.each([
  ["id-expired.pdf", "expired"],
  ["agreement-incomplete.pdf", "incomplete"],
  ["unreadable.pdf", "unreadable"],
  ["Form Unsigned.PDF", "unsigned"],
  ["id-mismatch.pdf", "mismatch"],
  ["id-current.pdf", null],
])("finds in the name “%s” the issue: %s", (fileName, issue) => {
  expect(findIssueInName(fileName)).toBe(issue);
});
