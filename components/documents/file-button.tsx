"use client";

import { Button } from "@toraline.tech/ui";
import { useRef, type ComponentProps } from "react";

import { FileInput } from "./file-input";

type FileButtonProps = Pick<ComponentProps<typeof Button>, "variant" | "size" | "className"> & {
  label: string;
  documentName: string;
  isUploading: boolean;
  onChoose: (file: File) => void;
};

/** Opens the file window of the computer. */
export function FileButton({
  label,
  documentName,
  isUploading,
  onChoose,
  ...look
}: FileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <Button
        {...look}
        loading={isUploading}
        aria-label={`${label}, ${documentName}`}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </Button>
      <FileInput ref={inputRef} documentName={documentName} onChoose={onChoose} />
    </>
  );
}
