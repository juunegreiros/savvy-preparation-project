"use client";

import { useState, type DragEvent, type ReactNode } from "react";

import { FileButton } from "@/components/documents/file-button";
import { UploadIcon } from "@/components/icons";
import { UPLOAD } from "@/lib/documents/constants";

type DropZoneProps = {
  /** What is under the text, for example a button. */
  children?: ReactNode;
  onChoose: (file: File) => void;
};

/** The area that takes a file that is dropped on it. */
export function DropZone({ children, onChoose }: DropZoneProps) {
  const [isOver, setIsOver] = useState(false);
  const look = isOver ? "bg-selected border-focus" : "bg-page border-strong";

  function handleDragOver(event: DragEvent): void {
    // Without this, the browser opens the file in the place of the page.
    event.preventDefault();
    setIsOver(true);
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    setIsOver(false);
    const file = event.dataTransfer.files[0];
    if (file) onChoose(file);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center gap-1 rounded-lg border border-dashed p-4 text-center [&>:not(button)]:pointer-events-none ${look}`}
    >
      <UploadIcon className="text-primary size-5" />
      <p className="text-sm font-medium">{isOver ? UPLOAD.dropNow : UPLOAD.drop}</p>
      <p className="text-tertiary text-xs">{UPLOAD.rule}</p>
      {children}
    </div>
  );
}

type DropAreaProps = {
  documentName: string;
  onChoose: (file: File) => void;
};

/** Takes the first file of a document: dropped on the area, or chosen with the button. */
export function DropArea({ documentName, onChoose }: DropAreaProps) {
  return (
    <>
      <DropZone onChoose={onChoose} />
      <FileButton
        className="w-full"
        label={UPLOAD.chooseFile}
        documentName={documentName}
        isUploading={false}
        onChoose={onChoose}
      />
    </>
  );
}
