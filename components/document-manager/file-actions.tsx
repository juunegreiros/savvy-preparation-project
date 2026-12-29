"use client";

import { IconButton } from "@toraline.tech/ui";
import type { ComponentProps } from "react";

import { DownloadIcon, EyeIcon, TrashIcon } from "@/components/icons";
import { getDownloadUrl, getViewUrl } from "@/lib/documents/client";
import { FILE_LINKS } from "@/lib/documents/constants";

import { Hint } from "./hint";

type SavedFile = { id: string; fileName: string };

const ICON_LINK_CLASS =
  "text-primary hover:bg-selected focus-visible:outline-focus inline-flex size-8 items-center justify-center rounded-md focus-visible:outline-2";

/** The two icons that show and download a saved file. */
export function FileActions({ file: { id, fileName } }: { file: SavedFile }) {
  return (
    <>
      <Hint label={FILE_LINKS.view}>
        <a
          href={getViewUrl(id)}
          target="_blank"
          aria-label={`${FILE_LINKS.view} ${fileName}`}
          className={ICON_LINK_CLASS}
        >
          <EyeIcon className="size-4" />
        </a>
      </Hint>
      <Hint label={FILE_LINKS.download}>
        <a
          href={getDownloadUrl(id)}
          aria-label={`${FILE_LINKS.download} ${fileName}`}
          className={ICON_LINK_CLASS}
        >
          <DownloadIcon className="size-4" />
        </a>
      </Hint>
    </>
  );
}

type RemoveButtonProps = Pick<ComponentProps<typeof IconButton>, "onClick"> & {
  fileName: string;
  /** Why the file can't be removed, or null when it can. */
  refusal: string | null;
};

/** The icon that removes a file. When it can't, it still takes the focus, so its hint can say why. */
export function RemoveButton({ fileName, refusal, onClick }: RemoveButtonProps) {
  const isRefused = refusal !== null;

  return (
    <Hint label={refusal ?? FILE_LINKS.remove}>
      <IconButton
        icon={TrashIcon}
        size="sm"
        aria-label={`${FILE_LINKS.remove} ${fileName}`}
        aria-disabled={isRefused}
        className="text-primary! aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
        onClick={isRefused ? undefined : onClick}
      />
    </Hint>
  );
}
