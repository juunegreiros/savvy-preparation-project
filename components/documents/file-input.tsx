"use client";

import type { ChangeEvent, Ref } from "react";

type FileInputProps = {
  /** A press on it opens the file window of the computer. */
  ref: Ref<HTMLInputElement>;
  documentName: string;
  onChoose: (file: File) => void;
};

/** The hidden input that a button uses to open the file window. */
export function FileInput({ ref, documentName, onChoose }: FileInputProps) {
  function handleChange({ target }: ChangeEvent<HTMLInputElement>): void {
    const file = target.files?.[0];
    if (file) onChoose(file);
    // Without this, choosing the same file again does nothing.
    target.value = "";
  }

  return (
    <input
      ref={ref}
      type="file"
      accept=".pdf,application/pdf"
      aria-label={documentName}
      className="hidden"
      onChange={handleChange}
    />
  );
}
