import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import { getDownloadUrl, getViewUrl } from "@/lib/documents/client";
import { DOCUMENT_HISTORY, FILE_LINKS } from "@/lib/documents/constants";
import type { SentFile } from "@/lib/documents/types";

import { History } from "./history";

const CURRENT: SentFile = {
  id: "0b0c4c0e-51a5-4e0b-8a55-6f6f0a3c9d02",
  fileName: "id-current.pdf",
  status: "verified",
  issueCode: null,
  signedName: null,
  createdAt: "2026-12-28T21:30:00.000Z",
};
const REJECTED: SentFile = {
  ...CURRENT,
  id: "6f1f3a4e-6c0e-4b43-9d53-2f0d3c1b7a10",
  fileName: "id-expired.pdf",
  status: "needs_fix",
  issueCode: "expired",
};

it("has View and Download in every row, each for its own file", () => {
  render(<History files={[CURRENT, REJECTED]} />);
  const rows = screen.getAllByRole("listitem");

  expect(rows).toHaveLength(2);
  [CURRENT, REJECTED].forEach(({ id, fileName }, index) => {
    const row = within(rows[index]);
    const getLink = (action: string) => row.getByRole("link", { name: `${action} ${fileName}` });
    expect(getLink(FILE_LINKS.view)).toHaveAttribute("href", getViewUrl(id));
    expect(getLink(FILE_LINKS.download)).toHaveAttribute("href", getDownloadUrl(id));
  });
});

it("shows nothing when nothing was sent", () => {
  render(<History files={[]} />);

  expect(screen.queryByText(DOCUMENT_HISTORY.title)).not.toBeInTheDocument();
});
