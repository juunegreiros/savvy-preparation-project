"use client";

import { ButtonLink } from "@toraline.tech/ui";

import { getDownloadUrl, getViewUrl } from "@/lib/documents/client";
import { FILE_LINKS } from "@/lib/documents/constants";

/** The look of an action that is only underlined text. */
export const TEXT_ACTION_CLASS = "px-0 underline underline-offset-4";

type FileLinksProps = {
  /** The id of the saved file. */
  id: string;
  /** What a screen reader says after "View" and "Download". */
  name: string;
};

/** The links that show and download a saved file. */
export function FileLinks({ id, name }: FileLinksProps) {
  return (
    <>
      <ButtonLink
        variant="ghost"
        size="sm"
        className={TEXT_ACTION_CLASS}
        href={getViewUrl(id)}
        target="_blank"
        aria-label={`${FILE_LINKS.view} ${name}`}
      >
        {FILE_LINKS.view}
      </ButtonLink>
      <ButtonLink
        variant="ghost"
        size="sm"
        className={TEXT_ACTION_CLASS}
        href={getDownloadUrl(id)}
        aria-label={`${FILE_LINKS.download} ${name}`}
      >
        {FILE_LINKS.download}
      </ButtonLink>
    </>
  );
}
