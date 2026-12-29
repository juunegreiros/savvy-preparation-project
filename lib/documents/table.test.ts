import { expect, it } from "vitest";

import { createDocument, createSentFile } from "@/testing/documents";

import { SLOW_VALIDATION_HINT, STATUS_HINTS, type SortColumn } from "./constants";
import { countLines, filterLines, FIRST_SORT, getDocumentLine, sortLines } from "./table";
import type { DocumentState } from "./types";

const SIGN_AGAIN: Partial<DocumentState> = {
  type: "form_u4",
  status: "needed",
  issueCode: "details_changed",
  file: null,
  history: [createSentFile({ status: "signed", fileName: "form-u4.pdf" })],
};

const toLines = (changes: Partial<DocumentState>[]) =>
  changes.map((change, index) =>
    getDocumentLine(createDocument({ key: String(index), ...change })),
  );
const getKeys = (lines: ReturnType<typeof toLines>) => lines.map(({ document }) => document.key);

it.each([
  ["needs_action", "needed", {}],
  ["needs_action", "uploaded", {}],
  ["needs_action", "needs_fix", {}],
  ["needs_action", "to sign again", SIGN_AGAIN],
  ["validating", "checking", {}],
  ["done", "verified", {}],
  ["done", "signed", {}],
] as const)("puts in “%s” a document that is %s", (group, status, change) => {
  const lines = toLines([{ status, ...change } as Partial<DocumentState>]);

  expect(filterLines(lines, group)).toEqual(lines);
  expect(countLines(lines)).toEqual({
    all: 1,
    needs_action: 0,
    validating: 0,
    done: 0,
    [group]: 1,
  });
});

it("shows a form to sign again as Needs fix, with its old file", () => {
  const [line] = toLines([SIGN_AGAIN]);

  expect(line.label).toBe("Needs fix");
  expect(line.file?.fileName).toBe("form-u4.pdf");
});

it.each<[string, Partial<DocumentState>, string]>([
  ["needed", { status: "needed" }, STATUS_HINTS.needed],
  ["uploaded", { status: "uploaded" }, STATUS_HINTS.uploaded],
  ["validating", { status: "checking" }, STATUS_HINTS.checking],
  ["slow to validate", { status: "checking", canCheckAgain: true }, SLOW_VALIDATION_HINT],
  [
    "rejected",
    { status: "needs_fix", issueCode: "expired" },
    "Your document has expired. Upload a current one.",
  ],
  ["to sign again", SIGN_AGAIN, "Your details changed. Please sign again."],
  ["verified", { status: "verified" }, STATUS_HINTS.verified],
  ["signed", { status: "signed" }, STATUS_HINTS.signed],
])("says what to do about a document that is %s", (_name, change, hint) => {
  expect(toLines([change])[0].hint).toBe(hint);
});

it("starts with what needs action, then validating, then done, and keeps the server's order inside each", () => {
  const lines = toLines([
    { status: "verified" },
    { status: "checking" },
    { status: "needs_fix" },
    { status: "signed" },
    { status: "needed" },
  ]);

  expect(getKeys(sortLines(lines, FIRST_SORT))).toEqual(["2", "4", "1", "0", "3"]);
  expect(getKeys(sortLines(lines, { ...FIRST_SORT, isReversed: true }))).toEqual([
    "0",
    "3",
    "1",
    "2",
    "4",
  ]);
});

it.each<[SortColumn, string[], string[]]>([
  ["document", ["1", "0", "2"], ["2", "0", "1"]],
  ["file", ["0", "1", "2"], ["1", "0", "2"]],
  ["lastUpdate", ["1", "0", "2"], ["0", "1", "2"]],
])("sorts by %s, in both directions, with an empty one last", (column, normal, reversed) => {
  const lines = toLines([
    {
      name: "Form U4",
      history: [createSentFile({ fileName: "a.pdf" })],
      statusChangedAt: "2026-12-28T21:00:00.000Z",
    },
    {
      name: "Agreement",
      history: [createSentFile({ fileName: "b.pdf" })],
      statusChangedAt: "2026-12-28T20:00:00.000Z",
    },
    { name: "Photo ID", status: "needed" },
  ]);

  expect(getKeys(sortLines(lines, { column, isReversed: false }))).toEqual(normal);
  expect(getKeys(sortLines(lines, { column, isReversed: true }))).toEqual(reversed);
});
