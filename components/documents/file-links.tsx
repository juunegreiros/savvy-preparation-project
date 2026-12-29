"use client";

import { ButtonLink } from "@toraline.tech/ui";

import { getDownloadUrl, getViewUrl } from "@/lib/documents/client";
import { DOCUMENTS, FILE_LINKS } from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";

/** The look of an action that is only underlined text. */
export const TEXT_ACTION_CLASS = "px-0 underline underline-offset-4";

/** The links that show and download the current file of a document. With no file, there are none. */
export function FileLinks({ document: { type, file } }: { document: DocumentState }) {
  if (!file) return null;
  const { name } = DOCUMENTS[type];

  return (
    <>
      <ButtonLink
        variant="ghost"
        size="sm"
        className={TEXT_ACTION_CLASS}
        href={getViewUrl(file.id)}
        target="_blank"
        aria-label={`${FILE_LINKS.view} ${name}`}
      >
        {FILE_LINKS.view}
      </ButtonLink>
      <ButtonLink
        variant="ghost"
        size="sm"
        className={TEXT_ACTION_CLASS}
        href={getDownloadUrl(file.id)}
        aria-label={`${FILE_LINKS.download} ${name}`}
      >
        {FILE_LINKS.download}
      </ButtonLink>
    </>
  );
}
