"use client";

import { ActionMenu } from "@toraline.tech/ui";
import { useRouter } from "next/navigation";

import { EyeIcon } from "@/components/icons";
import { DOCUMENT_TABLE } from "@/lib/documents/constants";
import type { DocumentLine } from "@/lib/documents/table";
import { getDocumentUrl } from "@/lib/onboarding/constants";

/** The three dots of a document, with everything the advisor can do with it. */
export function DocumentActions({ line: { document } }: { line: DocumentLine }) {
  const { push } = useRouter();

  return (
    <ActionMenu
      aria-label={DOCUMENT_TABLE.getActionsLabel(document.name)}
      items={[
        {
          key: "details",
          label: DOCUMENT_TABLE.seeDetails,
          icon: EyeIcon,
          onSelect: () => push(getDocumentUrl(document.key), { scroll: false }),
        },
      ]}
    />
  );
}
