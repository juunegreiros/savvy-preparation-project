import { beforeEach, expect, it, vi } from "vitest";

import { savedDocuments } from "@/testing/fake-document-repository";

import { mockProvider } from "./mock";
import { startChecks } from "./service";

const { afterTasks } = vi.hoisted(() => ({ afterTasks: [] as (() => Promise<void>)[] }));

vi.mock("next/server", () => ({ after: (task: () => Promise<void>) => afterTasks.push(task) }));
vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

const DOCUMENT = {
  id: "document-1",
  advisorId: "advisor-1",
  type: "photo_id",
  addedDocumentId: null,
  status: "checking",
  file: Buffer.from("%PDF"),
  fileName: "id.pdf",
  issueCode: null,
  signedName: null,
    sizeInBytes: 8,
  createdAt: new Date(),
  statusChangedAt: new Date(),
} as const;

beforeEach(() => {
  afterTasks.length = 0;
  savedDocuments.length = 0;
  savedDocuments.push({ ...DOCUMENT });
});

it("saves the answer of a check", async () => {
  vi.spyOn(mockProvider, "check").mockResolvedValue("expired");
  startChecks([DOCUMENT]);
  await afterTasks[0]();

  expect(savedDocuments[0]).toMatchObject({ status: "needs_fix", issueCode: "expired" });
});

it("changes nothing when the document is no longer Checking", async () => {
  vi.spyOn(mockProvider, "check").mockImplementation(async () => {
    savedDocuments[0].status = "verified";
    return "expired";
  });
  startChecks([DOCUMENT]);
  await afterTasks[0]();

  expect(savedDocuments[0]).toMatchObject({ status: "verified", issueCode: null });
});

it("changes no status when the check itself fails", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(mockProvider, "check").mockRejectedValue(new Error("No connection"));
  startChecks([DOCUMENT]);
  await afterTasks[0]();

  expect(savedDocuments[0].status).toBe("checking");
  log.mockRestore();
});
