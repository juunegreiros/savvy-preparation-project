import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { createSentFile } from "@/testing/documents";

import { getEarlierFileText, getFileText } from "./file-text";

const TODAY = { createdAt: new Date(2026, 11, 28, 21, 30).toISOString(), sizeInBytes: 2_500_000 };

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 28, 22, 0) });
});

afterEach(() => {
  vi.useRealTimers();
});

it("writes the size and the time of the current file, and who signed it", () => {
  expect(getFileText(createSentFile(TODAY))).toBe("2.4 MB, today at 9:30 PM");
  expect(getFileText(createSentFile({ ...TODAY, signedName: "Ana Souza" }))).toBe(
    "2.4 MB, signed by Ana Souza today at 9:30 PM",
  );
});

it("writes why an earlier file is not the current one", () => {
  const yesterday = new Date(2026, 11, 27, 21, 10).toISOString();

  expect(getEarlierFileText(createSentFile(TODAY))).toBe(
    "2.4 MB, sent today at 9:30 PM. A newer file was sent.",
  );
  expect(
    getEarlierFileText(createSentFile({ ...TODAY, createdAt: yesterday, issueCode: "expired" })),
  ).toBe("2.4 MB, sent Dec 27 at 9:10 PM. Your document has expired.");
  expect(
    getEarlierFileText(
      createSentFile({ ...TODAY, signedName: "Ana Souza", issueCode: "details_changed" }),
    ),
  ).toBe("2.4 MB, signed today at 9:30 PM. Your details changed.");
});
