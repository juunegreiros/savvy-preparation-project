"use client";

import { Button } from "@toraline.tech/ui";
import { useRef, type ChangeEvent, type ComponentProps } from "react";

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

  function handleChange({ target }: ChangeEvent<HTMLInputElement>): void {
    const file = target.files?.[0];
    if (file) onChoose(file);
    // Without this, choosing the same file again does nothing.
    target.value = "";
  }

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
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label={documentName}
        className="hidden"
        onChange={handleChange}
      />
    </>
  );
}
